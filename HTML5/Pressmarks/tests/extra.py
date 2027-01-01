from browser_helpers import *
with sync_playwright() as p:
 b=browser(p)
 c,pg,errs,_=load(b,390,844,True,2,audio=True,muted_host=True,checkpoint=4)
 # Host muted at startup, then visible action while still muted.
 first=pg.locator('.type:not(:disabled)').first;first.tap()
 assert pg.evaluate('window.__media.every(a=>a.paused&&a.muted)')
 assert pg.locator('.slot.filled').count()==1
 before=pg.locator('.slot.filled').inner_text()
 pg.set_viewport_size({'width':844,'height':390});layout(pg,844,390)
 assert pg.locator('.slot.filled').inner_text()==before
 pg.set_viewport_size({'width':390,'height':844});layout(pg,390,844)
 pg.evaluate('window.__hostAudio(true)')
 pg.wait_for_function("window.__media[0].currentTime>0.05")
 # Inject real document visibility interface to exercise handler; not physical browser minimization.
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
 assert pg.evaluate('window.__media.every(a=>a.paused&&a.muted)')
 assert pg.locator('#field').evaluate('(n)=>n.inert')
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))")
 assert not pg.locator('#field').evaluate('(n)=>n.inert')
 assert pg.locator('.slot.filled').inner_text()==before
 assert pg.locator('body').evaluate('(n)=>getComputedStyle(n).userSelect')=='none'
 assert not errs;print('PASS host-muted startup, simulated rotation both directions preserving in-progress word, visibility handler stops media/input, user-select none',flush=True);c.close()
 # Unsupported preferred language defaults to English and unsupported ads advance normally.
 c=b.new_context(viewport={'width':960,'height':540});pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.add_init_script("sessionStorage.setItem('pressmarks-test-only',JSON.stringify({pressmarks_progress:JSON.stringify({next:1,bests:[]})}))")
 pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK.replace("language:'en'","language:'de'").replace('isInterstitialSupported:true','isInterstitialSupported:false')))
 pg.goto(BASE,wait_until='domcontentloaded');pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 assert pg.locator('html').get_attribute('lang')=='en'
 for word in WORDS[1]:solve(pg,word,keyboard=True)
 click(pg,'#primary');assert pg.locator('#issue-title').inner_text()=='The Harbor Post';assert not pg.evaluate("window.__calls.some(x=>x[0]==='ad')");assert not errs
 print('PASS unsupported Bridge language uses English fallback; unsupported ad advances without interruption',flush=True)
 c.close();b.close()
