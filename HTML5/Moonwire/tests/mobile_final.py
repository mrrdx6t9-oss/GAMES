from browser_helpers import *

# The hardest station, with a prepared saved checkpoint, played at normal
# game speed through actual touchscreen input (no model/time manipulation).
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors,ready=load(b,360,640,True,2,checkpoint=5,audio=True)
 assert 'STATION 06' in pg.locator('#station-index').inner_text()
 assert pg.locator('#keys-hint').inner_text().startswith('Tap')
 start=time.monotonic()
 for n in range(15):
  for attempt in range(4):
   if n or attempt:pg.wait_for_function("!!document.querySelector('.channel.chosen.onband')",polling='raf',timeout=30000)
   r=pg.locator('.channel.chosen').bounding_box();assert r
   pg.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
   if int(pg.locator('#progress').inner_text().split('/')[0])==n+1:break
  else:raise AssertionError('Touch lock not registered')
 assert pg.locator('#panel-label').inner_text()=='STATION LINKED'
 duration=time.monotonic()-start
 samples=pg.evaluate("__calls.filter(x=>x[0]==='analytics'&&x[1]==='performance_sample').map(x=>x[2])")
 assert samples and all(29000<=x['active_ms']<=32000 for x in samples),samples
 fps=sum(x['fps_avg'] for x in samples)/len(samples)
 pg.locator('#panel-primary').tap();assert pg.locator('#panel-primary').is_disabled();assert pg.evaluate('__media.every(a=>a.muted&&a.paused)')
 pg.evaluate("__adDone('failed')");assert pg.locator('#panel-label').inner_text()=='RELAY COMPLETE'
 pg.wait_for_function("__calls.some(x=>x[0]==='set')")
 pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#panel-label').inner_text()=='RELAY COMPLETE'
 pg.locator('#panel-secondary').tap();assert 'STATION 06' in pg.locator('#station-index').inner_text() and pg.locator('#progress').inner_text()=='0 / 15'
 layout(pg,360,640);assert not errors,errors;b.close()
 print(f'360x640 DPR2 touch: final station 15/15, {duration:.2f}s, ready {ready:.2f}s; {len(samples)} mock performance window(s), {fps:.1f} FPS mean; failed post-level ad, checkpoint reload, final-station replay PASS.')
