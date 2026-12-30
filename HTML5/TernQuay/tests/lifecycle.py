from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors,t=load(b,320,568,True,2,audio=True)
 p=plan(pg,0);move(pg,p['actions'][0],True)
 pg.wait_for_function("__media[0].currentTime>.05&&!__media[0].paused&&!__media[0].muted")
 pg.wait_for_timeout(100);assert pg.evaluate("__media.slice(1).some(a=>a.currentTime>0)")
 def silent():assert pg.evaluate('__media.every(a=>a.muted&&a.paused)')
 pg.locator('#pause').tap();silent();pg.locator('#panel-primary').tap();pg.wait_for_function('!__media[0].paused')
 pg.evaluate('__hostAudio(false)');silent();pg.evaluate('__hostAudio(true)');pg.wait_for_function('!__media[0].paused')
 pg.evaluate('__hostPause(true)');silent();pg.evaluate('__hostPause(false)');pg.wait_for_function('!__media[0].paused')
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");silent();pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_function('!__media[0].paused')
 fuel=pg.locator('#fuel').inner_text();pg.set_viewport_size({'width':740,'height':360});layout(pg,740,360);assert pg.locator('#fuel').inner_text()==fuel
 pg.locator('#sound').tap();silent();pg.locator('#sound').tap();pg.wait_for_function('!__media[0].paused')
 # Context-menu prevented and long press no text selection.
 assert pg.evaluate("!document.querySelector('#harbor').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))")
 assert pg.evaluate("getComputedStyle(document.body).userSelect")== 'none'
 pg.set_viewport_size({'width':320,'height':568});layout(pg,320,568)
 for a in p['actions'][1:]:move(pg,a,True)
 pg.locator('#overlay').wait_for(state='visible');pg.wait_for_timeout(150);assert pg.evaluate("__media.find(a=>a.src.endsWith('/complete.mp3')).currentTime>0")
 pg.locator('#panel-primary').tap();silent();pg.evaluate("__adDone('failed')");pg.wait_for_function("document.querySelector('#shift-index').textContent.includes('02 /')")
 # Saved mute state and host mute startup.
 pg.locator('#sound').tap();silent();pg.wait_for_function("__calls.filter(x=>x[0]==='set').length>=2")
 pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#sound').get_attribute('aria-pressed')=='true';move(pg,plan(pg,1)['actions'][0],True);silent()
 assert pg.evaluate("__media.length===5&&__media.every(a=>a.readyState>=2&&Number.isFinite(a.duration)&&a.duration>0)")
 assert not errors,errors;c.close()
 c,pg,errors,t=load(b,1280,800,False,1,audio=True,muted_host=True)
 move(pg,plan(pg,0)['actions'][0]);silent();pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");move(pg,plan(pg,0)['actions'][0]);silent();assert not errors;c.close()
 print('Real compressed media decode and playback, action and finish cue, host/user mute, pause, visibility, rotate, long press/context menu, fail ad, saved mute and host mute startup/reload PASS.')
 b.close()
