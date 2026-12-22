"""Browser checks against actual UI using a controlled Bridge transport mock.
Serve the game folder with python -m http.server 8812 first."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys, time
root=Path(__file__).resolve().parents[1]
base=os.getenv('GAME_URL','http://127.0.0.1:8812')
chrome=os.getenv('CHROME','/tmp/lanternfarm-chrome/chromium')
mock=(root/'tests/mock-bridge.js').read_text()
def ready(page):
    page.goto(base,wait_until='domcontentloaded')
    page.locator('#begin').wait_for(timeout=12000)
    page.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')",timeout=12000)
def value(page,id):return int(page.locator('#'+id).inner_text())
def configure(page):
    for lane in range(3):
      for col in range(3):
        page.locator(f'#color-{col}').click()
        page.locator(f'#slot-{lane*3+col}').click()
def main():
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=chrome,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
  context=browser.new_context(viewport={'width':1280,'height':800}); page=context.new_page(); errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://bridge.playgama.com/**',lambda route:route.fulfill(status=200,content_type='application/javascript',body=mock))
  ready(page)
  assert page.evaluate("window.__calls.filter(x=>x[0]==='init')[0][1]")=='1.0.0'
  assert page.evaluate("window.__calls.filter(x=>x[0]==='message' && x[1]==='game_ready').length")==1
  assert page.evaluate("window.__calls.filter(x=>x[0]==='get').length")==1
  page.locator('#begin').click(); t=time.monotonic()
  page.locator('#color-1').click();page.locator('#slot-3').click()
  page.wait_for_function("Number(document.querySelector('#rescued').innerText)>=1",timeout=6500)
  assert time.monotonic()-t<6.5
  page.locator('#pause').click(); before=page.locator('#wave-clock').inner_text()
  page.wait_for_timeout(1200);assert page.locator('#wave-clock').inner_text()==before
  assert page.evaluate("document.querySelector('audio').paused")
  page.locator('#resume').click();page.evaluate("__hostPause(true)")
  before=page.locator('#wave-clock').inner_text();page.wait_for_timeout(1000)
  assert page.locator('#wave-clock').inner_text()==before
  page.evaluate("__hostPause(false)")
  page.evaluate("__hostAudio(false)");assert page.evaluate("document.querySelector('audio').paused")
  page.evaluate("__hostAudio(true)")
  for _ in range(3):
   configure(page)
   page.wait_for_timeout(1300)
  # A genuine played wave; use planned color coverage, not injected game state.
  page.locator('#next').wait_for(timeout=65000)
  assert page.evaluate("window.__calls.some(x=>x[0]==='analytics'&&x[1]==='progression_completed')")
  assert page.evaluate("window.__calls.some(x=>x[0]==='analytics'&&x[1]==='performance_sample')")
  assert page.evaluate("window.__calls.some(x=>x[0]==='set')")
  page.locator('#next').click()
  page.wait_for_function("window.__calls.some(x=>x[0]==='ad')")
  assert page.evaluate("document.querySelector('audio').paused")
  page.evaluate("__adDone('failed')")
  page.wait_for_function("document.querySelector('#wave-count').innerText.startsWith('2') && !document.querySelector('#begin').disabled",timeout=5000)
  assert '2' in page.locator('#wave-count').inner_text()
  page.reload();page.locator('#begin').wait_for(timeout=5000)
  assert '2' in page.locator('#wave-count').inner_text()
  page.locator('#begin').click();page.wait_for_timeout(500)
  assert not errors,errors
  print('Desktop: SDK startup/read/ready, real first rescue, user and host pause/audio, full wave, performance/progression, save, ad fail/resume, reload passed.')
  for width,height,touch in [(360,640,True),(320,568,True),(800,800,False),(740,360,True),(1920,1080,False)]:
   c=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
   pg=c.new_page();pg.route('https://bridge.playgama.com/**',lambda route:route.fulfill(status=200,content_type='application/javascript',body=mock))
   ready(pg)
   for el in ['#begin','#pause','#sound','#color-0','#color-2','#slot-8','#upgrade']:
    box=pg.locator(el).bounding_box();assert box and box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=width+1 and box['y']+box['height']<=height+1,(width,height,el,box)
   if touch: pg.locator('#begin').tap();pg.locator('#color-1').tap();pg.locator('#slot-3').tap()
   else: pg.locator('#begin').click();pg.locator('#color-1').click();pg.locator('#slot-3').click()
   assert value(pg,'nectar')==4
   assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1')
   pg.wait_for_timeout(150)
   print(f'Layout and tap/click {width}x{height}: PASS')
   c.close()
  browser.close()
if __name__=='__main__':main()
