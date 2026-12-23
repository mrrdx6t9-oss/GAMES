from playwright.sync_api import sync_playwright
import os
base=os.environ['GAME_URL']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROME'],headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 pg=b.new_page(viewport={'width':1280,'height':800})
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
 pg.goto(base,wait_until='domcontentloaded');pg.locator('.claim').first.wait_for();pg.wait_for_function("window.bridge && bridge.version=='2.5.3'")
 id=pg.locator('.claim').first.get_attribute('data-target');pg.locator('#object-'+id).click();assert pg.locator('#room-count').inner_text().startswith('1 of')
 assert not errs,errs
 print('Real local Bridge 2.5.3, external HTTP blocked, actual first target returned.')
 b.close()
