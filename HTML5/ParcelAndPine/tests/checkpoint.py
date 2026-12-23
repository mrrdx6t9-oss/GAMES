from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1];mock=(root/'tests/mock-bridge.js').read_text();base=os.environ['GAME_URL']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROME'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=b.new_context(viewport={'width':360,'height':640},has_touch=True,is_mobile=True)
 pg=ctx.new_page();pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=mock));pg.goto(base)
 pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 for _ in range(3):pg.locator('#object-'+pg.locator('.claim').first.get_attribute('data-target')).tap()
 pg.wait_for_function("window.__calls.filter(x=>x[0]==='set').length>=2")
 pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#room-count').inner_text().startswith('3 of')
 pg.set_viewport_size({'width':640,'height':360});pg.wait_for_timeout(300);pg.locator('#object-'+pg.locator('.claim').first.get_attribute('data-target')).tap()
 assert pg.locator('#room-count').inner_text().startswith('4 of')
 pg.locator('#help').click();assert 'arrow keys' not in pg.locator('#control-tip').inner_text();pg.locator('#close-help').click()
 pg.locator('#pause').click();pg.locator('#restart').click();assert pg.locator('#total').inner_text()=='0 / 74'
 ctx.close()
 ctx=b.new_context(viewport={'width':1280,'height':800});pg=ctx.new_page();pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=mock));pg.goto(base)
 pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 pg.locator('#object-0').focus();pg.keyboard.press('ArrowRight');assert pg.evaluate("document.activeElement.id")=='object-1'
 pg.locator('#object-'+pg.locator('.claim').first.get_attribute('data-target')).focus();pg.keyboard.press('Enter');assert pg.locator('#room-count').inner_text().startswith('1 of')
 print('Checkpoint restored, orientation rotation touch, mobile help, user restart, desktop keyboard navigation and collect PASS')
 b.close()
