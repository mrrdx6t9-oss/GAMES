from browser_helpers import *
profiles=[(1280,800,False,1),(320,568,True,2),(360,640,True,3),(740,360,True,1),(800,800,False,1),(1920,1080,False,2)]
with sync_playwright() as pw:
 b=browser(pw)
 for w,h,touch,dpr in profiles:
  c,pg,errors=load(b,w,h,touch,dpr=dpr)
  check_layout(pg,w,h);o=order(pg,0);assert board(pg)==o['board']
  t=time.monotonic();m=o['path'][0];make_move(pg,m,touch);assert board(pg)!=o['board'];assert time.monotonic()-t<5
  assert pg.locator('#moves').inner_text()=='1';pg.locator('#undo').click();assert board(pg)==o['board']
  pg.locator('#trace').click();assert pg.locator('#hints').inner_text()=='1';assert pg.locator('.control.guided').count()==1
  pg.locator('#pause').click();assert pg.locator('#pause-layer').is_visible();assert pg.locator('#turn-left').is_disabled()
  pg.locator('#resume').click();assert not pg.locator('#pause-layer').is_visible()
  pg.locator('#help').click();assert pg.locator('#help-layer').is_visible();pg.locator('#help-close').click()
  pg.evaluate('__hostPause(true)');assert pg.locator('#turn-right').is_disabled();pg.evaluate('__hostPause(false)');assert pg.locator('#turn-right').is_enabled()
  pg.evaluate('__hostAudio(false)');assert pg.locator('#sound').get_attribute('aria-pressed')=='true';pg.evaluate('__hostAudio(true)')
  pg.locator('#sound').click();pg.wait_for_function("window.__calls.some(x=>x[0]==='set'&&x[1][0]==='kiln_atlas_mute')")
  pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
  assert not errors,errors
  print(f'{w}x{h} DPR {dpr}: first input <5s, layout, press, undo, trace, help, user/host pause, mute-state reload PASS',flush=True)
  c.close()
 b.close()
