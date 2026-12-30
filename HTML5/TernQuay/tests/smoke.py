from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw)
 for w,h,touch,dpr in [(1280,800,False,1),(320,568,True,2),(360,640,True,3),(740,360,True,1),(800,800,False,1),(1920,1080,False,2)]:
  c,pg,errors,t=load(b,w,h,touch,dpr);layout(pg,w,h);assert t<5,(w,h,t)
  move(pg,plan(pg,0)['actions'][0],touch);layout(pg,w,h)
  pg.locator('#help').click();assert pg.locator('#overlay').is_visible();pg.locator('#panel-primary').click()
  pg.locator('#pause').click();assert pg.locator('#overlay').is_visible();pg.locator('#panel-primary').click()
  pg.evaluate('__hostPause(true)');assert pg.locator('#send').is_disabled();pg.evaluate('__hostPause(false)')
  click(pg,'#sound',touch);assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
  pg.wait_for_function("__calls.some(x=>x[0]==='set')");pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#sound').get_attribute('aria-pressed')=='true';assert not errors,errors
  print(f'{w}x{h} DPR {dpr}: ready {t:.2f}s, first dispatch, layout, help, pause, host pause, mute reload PASS',flush=True)
  c.close()
 b.close()
