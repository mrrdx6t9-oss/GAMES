from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=browser(p);ctx,pg,errors=load(b,800,800)
    pg.evaluate("""()=>sessionStorage.setItem('kite-current-test-only',JSON.stringify({kite_current_progress:JSON.stringify({completed:Array.from({length:6},()=>({medals:3,score:2700}))})}))""")
    pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
    assert 'Crown' in pg.locator('#result-title').inner_text()
    pg.locator('#result-next').click()
    assert pg.locator('#route-index').text_content()=='Route 01 / 06'
    assert pg.locator('#start-note').is_visible()
    pg.wait_for_function("window.__calls.some(x=>x[0]==='set')")
    aim(pg,.5,launch=True);wait_ring(pg,1);assert pg.locator('#pass-count').inner_text().startswith('1 /')
    assert not errors,errors
    print('Completed-session checkpoint restored; explicit new relay resets to route 1, first real hoop passed.')
    b.close()
