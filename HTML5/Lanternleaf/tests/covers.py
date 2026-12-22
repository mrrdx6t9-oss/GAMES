from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import os
root=Path(__file__).resolve().parents[1]
mock=(root/'tests/mock-bridge.js').read_text()
dims=[(1920,1080,'landscape'),(1080,1920,'portrait'),(800,800,'square')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/lanternfarm-chrome/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 pages=[]
 # Real running game, all input through buttons; only Bridge external transport mocked.
 for w,h,name in dims:
  c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=h>w,is_mobile=h>w)
  page=c.new_page();page.route('https://bridge.playgama.com/**',lambda route:route.fulfill(status=200,content_type='application/javascript',body=mock))
  page.goto(os.getenv('GAME_URL','http://127.0.0.1:8814'),wait_until='domcontentloaded');page.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
  page.locator('#begin').click(force=True)
  page.locator('#color-1').click();page.locator('#slot-3').click()
  page.locator('#color-2').click();page.locator('#slot-7').click()
  pages.append((page,w,h,name))
 for page,w,h,name in pages:
  page.wait_for_function("Number(document.querySelector('#rescued').innerText)>=2",timeout=18000)
  # Use actual nectar earned to plant new blooms and retain action in the frame.
  for slot,col in [(1,1),(4,0),(6,0)]:
   if int(page.locator('#nectar').inner_text())>=3:
    page.locator(f'#color-{col}').click();page.locator(f'#slot-{slot}').click()
  page.wait_for_timeout(1500)
  path=root/'promo'/f'play-{w}x{h}.png'
  page.screenshot(path=str(path))
  im=Image.open(path);assert im.size==(w,h)
  im.convert('RGB').save(root/'promo'/f'cover-{name}.jpg',quality=91,optimize=True)
  print(name,im.size,'guided',page.locator('#rescued').inner_text(),'flight clock',page.locator('#wave-clock').inner_text(),flush=True)
 b.close()
