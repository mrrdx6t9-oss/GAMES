from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw)
 for w,h,d,touch in [(1280,800,1,False),(320,568,2,True),(360,640,3,True),(740,360,1,True),(800,800,1,False),(1920,1080,2,False)]:
  c,pg,errors,t=load(b,w,h,touch,d,audio=True);layout(pg,w,h);assert t<5
  start=time.monotonic()
  if not touch and w==1280:
   idx=int(pg.locator('.channel.chosen').get_attribute('data-channel'));pg.keyboard.press(str(idx+1));assert pg.locator('#progress').inner_text()=='1 / 15'
  else:lock(pg,touch,True)
  elapsed=time.monotonic()-start;assert elapsed<2
  assert pg.locator('#progress').inner_text()=='1 / 15'
  assert pg.locator('kbd:visible').count()==(0 if touch else 3)
  click(pg,'#pause',touch);assert pg.locator('#panel-label').inner_text()=='RECEIVER PAUSED';assert pg.locator('.channel.chosen').is_disabled();click(pg,'#panel-primary',touch)
  click(pg,'#help',touch);assert pg.locator('#panel-label').inner_text()=='FIELD MANUAL';click(pg,'#panel-primary',touch)
  pg.evaluate('__hostPause(true)');assert pg.locator('.channel.chosen').is_disabled();pg.evaluate('__hostPause(false)');assert not pg.locator('.channel.chosen').is_disabled()
  click(pg,'#sound',touch);assert pg.locator('#sound').get_attribute('aria-pressed')=='true';pg.wait_for_function("__calls.some(x=>x[0]==='set')")
  pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
  assert not errors,errors;print(f'{w}x{h} DPR {d}: ready {t:.2f}s, first lock {elapsed:.2f}s, layout/help/pause/host pause/mute reload PASS',flush=True);c.close()
 b.close()
