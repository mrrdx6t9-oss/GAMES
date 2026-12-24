from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=browser(p)
    for w,h in [(320,568),(740,360)]:
        ctx,pg,errors=load(b,w,h,True,dpr=2)
        for index in range(6):
            pg.evaluate("""i=>sessionStorage.setItem('kite-current-test-only',JSON.stringify({kite_current_progress:JSON.stringify({completed:Array.from({length:6},(_,x)=>x<i?{medals:3,score:2000}:null)})}))""",index)
            pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
            check_layout(pg,w,h)
            route=pg.locator('.route-card').bounding_box();score=pg.locator('.score-card').bounding_box()
            assert route['x']+route['width']<=score['x']+1
            assert pg.evaluate("(()=>{let a=[...document.querySelectorAll('.route-card,.score-card,.goal,.progress-block,.brand')];return a.every(x=>x.scrollWidth<=x.clientWidth+2)})()")
            assert pg.locator('#start-note').is_visible()
        assert not errors,errors
        print(f'{w}x{h}: all 6 route names/cards fit, no header or progress overflow.',flush=True)
        ctx.close()
    ctx,pg,errors=load(b,1280,800)
    pg.locator('#sky').focus();pg.keyboard.press('Enter');wait_ring(pg,1)
    pg.keyboard.down('ArrowUp');pg.wait_for_timeout(300);pg.keyboard.up('ArrowUp');wait_ring(pg,2)
    assert pg.locator('#pass-count').inner_text().startswith('2 /')
    assert not errors,errors
    print('Keyboard-only launch and 2 hoops using Enter / ArrowUp PASS.')
    b.close()
