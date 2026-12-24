from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=browser(p);ctx,pg,errors=load(b,1280,800,mock=False)
    pg.wait_for_function("window.bridge && bridge.version==='2.5.3'")
    aim(pg,.5,launch=True);wait_ring(pg,1)
    assert pg.locator('#pass-count').inner_text().startswith('1 /')
    assert not errors,errors
    print('Unmodified bundled Bridge 2.5.3: external HTTP blocked, page loaded, real first hoop passed.')
    b.close()
