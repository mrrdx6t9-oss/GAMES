from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors,t=load(b,360,640,True,2,audio=True)
 lock(pg,True,True)
 pg.wait_for_function("__media[0].readyState>=2&&!__media[0].paused&&__media[0].currentTime>0")
 pg.wait_for_function("__media.some(a=>!a.loop&&a.readyState>=2&&a.currentTime>0)")
 # A deliberate wrong-channel and off-band attempt leave packet count unchanged.
 chosen=pg.locator('.channel.chosen');wrong=pg.locator('.channel:not(.chosen)').first
 wrong.tap();assert pg.locator('#readout').get_attribute('data-kind')=='miss';assert pg.locator('#progress').inner_text()=='1 / 15'
 if 'onband' not in chosen.get_attribute('class'):chosen.tap();assert pg.locator('#readout').get_attribute('data-kind')=='miss'
 assert pg.locator('#progress').inner_text()=='1 / 15'
 pg.evaluate('__hostAudio(false)');assert pg.evaluate('__media.every(a=>a.muted&&a.paused)');pg.evaluate('__hostAudio(true)');pg.wait_for_function("!__media[0].paused")
 pg.evaluate('__hostPause(true)');assert pg.locator('.channel.chosen').is_disabled();assert pg.evaluate('__media.every(a=>a.muted&&a.paused)');pg.evaluate('__hostPause(false)');pg.wait_for_function("!__media[0].paused")
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
 assert pg.locator('.channel.chosen').is_disabled();assert pg.evaluate('__media.every(a=>a.muted&&a.paused)')
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))")
 pg.wait_for_function("!__media[0].paused")
 pg.set_viewport_size({'width':740,'height':360});pg.wait_for_timeout(150);layout(pg,740,360);assert pg.locator('#progress').inner_text()=='1 / 15'
 assert pg.evaluate("!document.querySelector('canvas').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))")
 click(pg,'#pause',True);assert pg.evaluate('__media.every(a=>a.paused&&a.muted)');click(pg,'#panel-primary',True);pg.wait_for_function("!__media[0].paused")
 click(pg,'#sound',True);assert pg.evaluate('__media.every(a=>a.paused&&a.muted)');pg.wait_for_function("__calls.some(x=>x[0]==='set')")
 pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");lock(pg,True,True);assert pg.evaluate('__media.every(a=>a.paused&&a.muted)')
 assert not errors,errors;c.close()
 c,pg,errors,t=load(b,360,640,True,2,audio=True,muted_host=True);lock(pg,True,True);assert pg.evaluate('__media.every(a=>a.paused&&a.muted)');assert not errors,errors;b.close()
 print('Actual compressed media decode and playback, miss/retry, host/user mute, host/user pause, injected visibility, orientation resize, contextmenu prevention, saved mute, start host-muted PASS.')
