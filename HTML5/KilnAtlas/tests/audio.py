from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw);ctx=b.new_context(viewport={'width':1280,'height':800});pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script("""(()=>{const A=window.Audio;window.__media=[];window.Audio=function(...args){const v=new A(...args);window.__media.push(v);return v};window.Audio.prototype=A.prototype})()""")
 pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK))
 pg.goto(BASE,wait_until='domcontentloaded');pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 pg.wait_for_function("__media.length===5&&__media.every(a=>a.readyState>=2&&Number.isFinite(a.duration)&&a.duration>0)",timeout=15000)
 def media(k):return pg.evaluate("k=>{let a=__media.find(a=>a.src.endsWith('/'+k+'.mp3'));return {paused:a.paused,muted:a.muted,time:a.currentTime,duration:a.duration}}",k)
 def silence():assert pg.evaluate('__media.every(a=>a.paused&&a.muted)')
 assert media('music')['paused'];o=order(pg,0);m=o['path'][0]
 select(pg,m['row'],m['col']);pg.wait_for_timeout(100);assert media('ui')['time']>0
 turn(pg,m['dir']);pg.wait_for_function("__media[0].currentTime>.1&&!__media[0].paused&&!__media[0].muted")
 assert media('match')['time']>0 or media('turn')['time']>0
 pg.locator('#pause').click();silence();pg.locator('#resume').click();pg.wait_for_function("!__media[0].paused")
 pg.evaluate('__hostAudio(false)');silence();pg.evaluate('__hostAudio(true)');pg.wait_for_function('!__media[0].paused')
 pg.evaluate('__hostPause(true)');silence();pg.evaluate('__hostPause(false)');pg.wait_for_function('!__media[0].paused')
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");silence();pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_function('!__media[0].paused')
 pg.locator('#sound').click();silence();pg.locator('#sound').click();pg.wait_for_function('!__media[0].paused')
 for m in o['path'][1:]:make_move(pg,m)
 pg.locator('#result-layer').wait_for(state='visible');assert board(pg)==o['target'];pg.wait_for_timeout(180);assert media('music')['paused'];assert media('finish')['time']>0 and not media('finish')['muted']
 pg.locator('#next').click();pg.locator('#pause-layer').wait_for(state='visible');silence();pg.evaluate("__adDone('failed')");pg.wait_for_function("document.querySelector('#order-index').textContent.includes('02 /')");assert media('music')['paused'];make_move(pg,order(pg,1)['path'][0]);pg.wait_for_function('!__media[0].paused')
 pg.locator('#sound').click();silence();pg.wait_for_function("__calls.filter(x=>x[0]==='set').length>=2")
 pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#sound').get_attribute('aria-pressed')=='true';make_move(pg,order(pg,1)['path'][0]);pg.wait_for_timeout(300);silence()
 assert not errors,errors
 print('Five actual compressed MP3s decoded. UI, turn/match and finish cues play; music advances, pause/resume and host mute, hidden state, failed ad silence, next commissioning and saved mute reload PASS.')
 b.close()
