from pathlib import Path
from playwright.sync_api import sync_playwright
import os,time
root=Path(__file__).resolve().parents[1]
base=os.environ['GAME_URL'];mock=(root/'tests/mock-bridge.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROME'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
 for w,h,touch in [(1280,800,False),(360,640,True),(320,568,True),(740,360,True),(800,800,False),(1920,1080,False)]:
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch)
  pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=mock))
  pg.goto(base,wait_until='domcontentloaded');pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
  assert pg.evaluate("window.__calls.filter(x=>x[0]==='init')[0][1]")=='1.0.0'
  assert pg.evaluate("window.__calls.filter(x=>x[0]==='message'&&x[1]==='game_ready').length")==1
  for el in ['#scene','#sound','#help','#pause','#hint','#clues','#room-count']:
   box=pg.locator(el).bounding_box()
   assert box and box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(w,h,el,box)
  if w==1280:pg.screenshot(path=str(root/'promo/preview-desktop.png'))
  if w==360:pg.screenshot(path=str(root/'promo/preview-mobile.png'))
  target=pg.locator('.claim').first.get_attribute('data-target');t=time.monotonic()
  o=pg.locator('#object-'+target)
  if touch:o.tap()
  else:o.click()
  assert pg.locator('#room-count').inner_text().startswith('1 of')
  assert time.monotonic()-t<5
  pg.locator('#hint').click();assert pg.locator('#hints').inner_text()=='Hints: 1'
  pg.locator('#pause').click();assert pg.locator('#pause-layer').is_visible();assert pg.evaluate("document.querySelector('#audio-music').paused")
  pg.locator('#resume').click();assert not pg.locator('#pause-layer').is_visible()
  pg.evaluate('__hostPause(true)');assert pg.locator('#pause-layer').is_visible();pg.evaluate('__hostPause(false)')
  pg.evaluate('__hostAudio(false)');assert pg.evaluate("document.querySelector('#audio-music').paused");pg.evaluate('__hostAudio(true)')
  assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1')
  assert not errs,errs
  print(f'{w}x{h}: ready, first claim, hint, user/host pause, audio and responsive input PASS',flush=True)
  ctx.close()
 b.close()
