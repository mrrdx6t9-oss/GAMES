from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=browser(p);ctx=b.new_context(viewport={'width':1280,'height':800});pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script("""(()=>{const A=window.Audio;window.__media=[];window.Audio=function(...args){const v=new A(...args);window.__media.push(v);return v};window.Audio.prototype=A.prototype;})()""")
 pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK))
 pg.goto(BASE,wait_until='domcontentloaded');pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 pg.wait_for_function("__media.length===6&&__media.every(a=>a.readyState>=2&&Number.isFinite(a.duration)&&a.duration>0)",timeout=15000)
 def media(k):return pg.evaluate("k=>{let a=__media.find(a=>a.src.endsWith('/'+k+'.mp3'));return {paused:a.paused,muted:a.muted,time:a.currentTime,duration:a.duration,volume:a.volume,ended:a.ended}}",k)
 def silence():assert pg.evaluate('__media.every(a=>a.paused&&a.muted)')
 assert media('music')['paused'];r=pg.evaluate("""async()=>{const m=await import('./model.mjs');let r=m.buildRoute(0);return {duration:r.duration,gates:r.gates.map(g=>({time:g.time,y:m.center(g,g.options[0],g.time)}))}}""")
 aim(pg,r['gates'][0]['y'],launch=True);pg.wait_for_function("__media[0].currentTime>.1&&!__media[0].paused&&!__media[0].muted")
 t=time.monotonic();wait_ring(pg,1);pg.wait_for_timeout(120);assert media('pass')['time']>0
 pg.locator('#pause').click();assert media('music')['paused'];pg.locator('#resume').click();pg.wait_for_function("!__media[0].paused")
 pg.evaluate('__hostAudio(false)');silence();pg.evaluate('__hostAudio(true)');pg.wait_for_function('!__media[0].paused')
 pg.evaluate('__hostPause(true)');silence();pg.evaluate('__hostPause(false)');pg.wait_for_function('!__media[0].paused')
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");silence();pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_function('!__media[0].paused')
 pg.locator('#sound').click();silence();pg.locator('#sound').click();pg.wait_for_function('!__media[0].paused')
 for j,g in enumerate(r['gates'][1:],1):aim(pg,g['y']);wait_ring(pg,j+1)
 pg.locator('#result-layer').wait_for(state='visible',timeout=10000);assert pg.locator('#result-hits').inner_text()=='15 / 15';pg.wait_for_timeout(150);assert media('music')['paused'];assert media('complete')['time']>0 and not media('complete')['muted']
 pg.locator('#result-next').click();pg.locator('#pause-layer').wait_for(state='visible');silence();pg.evaluate("__adDone('failed')");pg.wait_for_function("document.querySelector('#route-index').textContent.includes('02 /')");assert media('music')['paused'];aim(pg,.5,launch=True);pg.wait_for_function('!__media[0].paused')
 pg.locator('#sound').click();silence();pg.wait_for_function("__calls.filter(x=>x[0]==='set').length>=2")
 pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#sound').get_attribute('aria-pressed')=='true';aim(pg,.5,launch=True);pg.wait_for_timeout(500);silence()
 assert not errors,errors
 print(f'Six real MP3s decoded; actual music time advances; pass/finish cues play, manual/host mute and pause, hidden-state freeze, failed ad pause, next-route restart and mute reload PASS. Route1 wall incl control tests {time.monotonic()-t:.2f}s.',flush=True)
 b.close()
