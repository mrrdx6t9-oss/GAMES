"""Real browser gameplay screenshots after completing the first three stops, no state injection."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import os
root=Path(__file__).resolve().parents[1];base=os.environ['GAME_URL'];mock=(root/'tests/mock-bridge.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROME'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,w,h in [('landscape',1920,1080),('portrait',1080,1920),('square',800,800)]:
  ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=h>w,is_mobile=h>w)
  pg=ctx.new_page();pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=mock))
  pg.goto(base,wait_until='domcontentloaded');pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
  for count in [6,8,10]:
   for _ in range(count):
    id=pg.locator('.claim').first.get_attribute('data-target');pg.locator('#object-'+id).click()
   pg.locator('#next').click()
   if count==8:pg.evaluate("__adDone('closed')")
  # One found item in the winter waiting room, actual active play.
  id=pg.locator('.claim').first.get_attribute('data-target');pg.locator('#object-'+id).click();pg.wait_for_timeout(400)
  assert pg.locator('#chapter').inner_text().startswith('STOP 04')
  pg.screenshot(path=str(root/f'promo/play-{w}x{h}.png'))
  im=Image.open(root/f'promo/play-{w}x{h}.png').convert('RGB');assert im.size==(w,h);im.save(root/f'promo/cover-{name}.jpg',quality=93,subsampling=0,optimize=True)
  print(f'{name}: live gameplay {w}x{h}, {root.joinpath(f"promo/cover-{name}.jpg").stat().st_size} bytes',flush=True)
  ctx.close()
 b.close()
