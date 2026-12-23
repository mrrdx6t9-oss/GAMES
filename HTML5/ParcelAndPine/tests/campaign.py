"""Controlled real-time browser campaign, exact UI clicks with a deliberate 4.7s search cadence.
Not a human player duration or retention measurement."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,time
root=Path(__file__).resolve().parents[1];mock=(root/'tests/mock-bridge.js').read_text();base=os.environ['GAME_URL']
paced=os.getenv('PACED','0')=='1'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROME'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
 ctx=b.new_context(viewport={'width':1280,'height':800})
 pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=mock))
 pg.goto(base,wait_until='domcontentloaded');pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 active=0;completed=0
 for room, count in enumerate([6,8,10,11,12,13,14],1):
  assert pg.locator('#chapter').inner_text().startswith('STOP '+str(room).zfill(2))
  start=time.monotonic()
  for j in range(count):
   id=pg.locator('.claim').first.get_attribute('data-target');pg.locator('#object-'+id).click()
   if paced and j<count-1:pg.wait_for_timeout(4700)
   if room==1 and j==2:
    assert pg.evaluate("window.__calls.filter(x=>x[0]==='set').length")>=1
   completed+=1
  active+=time.monotonic()-start
  assert pg.locator('#result').is_visible()
  print(f'Stop {room}: {count} real clicks, {time.monotonic()-start:.1f}s, score {pg.locator("#score").inner_text()}',flush=True)
  pg.locator('#next').click()
  if room in [2,4,6]:
   pg.wait_for_function(f"window.__calls.filter(x=>x[0]==='ad').length=={room//2}")
   assert pg.evaluate("document.querySelector('#audio-music').paused")
   pg.evaluate("__adDone('failed')" if room==4 else "__adDone('closed')")
  if room<7:pg.wait_for_function(f"document.querySelector('#chapter').innerText.startsWith('STOP {room+1:02}')")
 assert completed==74
 assert pg.locator('#total').inner_text()=='0 / 74'
 assert pg.evaluate("window.__calls.filter(x=>x[0]==='analytics'&&x[1]==='progression_completed').length")==7
 assert pg.evaluate("window.__calls.filter(x=>x[0]==='ad').length")==3
 if paced:assert pg.evaluate("window.__calls.some(x=>x[0]==='analytics'&&x[1]==='performance_sample')")
 assert not errors,errors
 print(f'CAMPAIGN PASS: 74 real claim clicks, 7 stops, 3 ad breaks (close and failure), restart; active browser test elapsed {active:.1f}s; paced={paced}.',flush=True)
 b.close()
