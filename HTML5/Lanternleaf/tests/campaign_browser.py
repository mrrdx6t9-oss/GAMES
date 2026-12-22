"""Full real-time UI campaign with controlled SDK ad transport; no game state injection."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, time
root=Path(__file__).resolve().parents[1]
mock=(root/'tests/mock-bridge.js').read_text()
colors=['Amber','Mint','Lilac']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/lanternfarm-chrome/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
 ctx=b.new_context(viewport={'width':1280,'height':800})
 pg=ctx.new_page()
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.route('https://bridge.playgama.com/**',lambda route:route.fulfill(status=200,content_type='application/javascript',body=mock))
 pg.goto(os.environ.get('GAME_URL','http://127.0.0.1:8812'),wait_until='domcontentloaded')
 pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 total=0
 for wave in range(1,7):
  assert pg.locator('#wave-count').inner_text()==f'{wave} / 6'
  pg.locator('#begin').click(); start=time.monotonic()
  while not pg.locator('#next').is_visible():
   for i in range(9):
    if pg.locator('#next').is_visible():break
    slot=pg.locator(f'#slot-{i}');label=slot.get_attribute('aria-label')
    nectar=int(pg.locator('#nectar').inner_text())
    color=colors[i%3]
    if color not in label and ('empty' not in label or nectar>=3):
     pg.locator(f'#color-{i%3}').click(timeout=2000)
     if not pg.locator('#next').is_visible():slot.click(timeout=2000)
    elif wave>=4 and 'rank 1' in label and nectar>=5:
     pg.locator(f'#color-{i%3}').click(timeout=2000)
     if not pg.locator('#next').is_visible():slot.click(timeout=2000)
     if pg.locator('#upgrade').is_enabled():pg.locator('#upgrade').click(timeout=2000)
   pg.wait_for_timeout(450)
  active=time.monotonic()-start;total+=active
  title=pg.locator('#result-title').inner_text()
  assert title==('A garden of light' if wave==6 else 'Lanterns aglow'), (wave,title)
  print(f'Wave {wave}: {active:.1f}s, {title}, score {pg.locator("#score").inner_text()}',flush=True)
  pg.locator('#next').click();pg.wait_for_function(f"window.__calls.filter(x=>x[0]==='ad').length=={wave}")
  pg.evaluate("__adDone('closed')")
  if wave<6:pg.wait_for_function(f"document.querySelector('#wave-count').innerText.startsWith('{wave+1}')")
  else:pg.wait_for_function("document.querySelector('#wave-count').innerText.startsWith('1')&& !document.querySelector('#begin').disabled")
 assert not errors,errors
 assert 300<=total<=440,total
 print(f'FULL UI CAMPAIGN PASS: {total:.1f} seconds of real-time browser wave play; final restart verified.',flush=True)
 b.close()
