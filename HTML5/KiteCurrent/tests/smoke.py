from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=browser(p)
    for w,h,touch,dpr in [(1280,800,False,1),(320,568,True,2),(360,640,True,2),(740,360,True,1),(800,800,False,1),(1920,1080,False,1)]:
        ctx,pg,errors=load(b,w,h,touch,dpr=dpr)
        check_layout(pg,w,h)
        assert pg.evaluate("window.__calls.filter(x=>x[0]==='init')[0][1]")=='0.9.1'
        assert pg.evaluate("window.__calls.filter(x=>x[0]==='get').length")==1
        assert pg.evaluate("window.__calls.filter(x=>x[0]==='message'&&x[1]==='game_ready').length")==1
        if touch:assert 'drag' in pg.locator('#start-hint').inner_text() and 'Up / Down' not in pg.locator('#start-hint').inner_text()
        else:assert 'pointer' in pg.locator('#start-hint').inner_text()
        if w==1280:pg.screenshot(path=str(ROOT/'promo/preview-desktop.png'))
        if w==360:pg.screenshot(path=str(ROOT/'promo/preview-mobile.png'))
        t=time.monotonic();aim(pg,.5,touch,True);wait_ring(pg,1)
        assert pg.locator('#pass-count').inner_text().startswith('1 /')
        assert time.monotonic()-t<5,(w,h,time.monotonic()-t)
        pg.locator('#pause').click();pg.locator('#pause-layer').wait_for(state='visible')
        paused_count=pg.locator('#passed-label').inner_text();assert int(paused_count.split()[0])>=1
        pg.wait_for_timeout(350)
        assert pg.locator('#passed-label').inner_text()==paused_count
        pg.locator('#resume').click();assert pg.locator('#pause-layer').is_hidden()
        pg.evaluate('__hostPause(true)');assert pg.locator('#pause-layer').is_visible()
        pg.evaluate('__hostPause(false)');assert pg.locator('#pause-layer').is_hidden()
        pg.evaluate('__hostAudio(false)');assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
        pg.evaluate('__hostAudio(true)');assert pg.locator('#sound').get_attribute('aria-pressed')=='false'
        pg.locator('#help').click();pg.locator('#help-layer').wait_for(state='visible');pg.locator('#help-close').click()
        if touch and w==360:
            pg.locator('#pause').click();before_rotate=pg.locator('#passed-label').inner_text()
            pg.set_viewport_size({'width':640,'height':360});pg.wait_for_timeout(160);check_layout(pg,640,360)
            assert pg.locator('#passed-label').inner_text()==before_rotate
            pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(160);check_layout(pg,w,h);pg.locator('#resume').click()
        if not touch:
            pg.locator('#sky').focus();pg.keyboard.down('ArrowUp');pg.wait_for_timeout(300);pg.keyboard.up('ArrowUp')
        pg.locator('#pause').click();pg.locator('#retry-pause').click();assert pg.locator('#start-note').is_visible()
        assert pg.locator('#pass-count').inner_text()=='0 / 8 hoops'
        assert not errors,(w,h,errors)
        print(f'{w}x{h} DPR {dpr}: first hoop under 5s, controls, manual/host pause, audio state, help, restart and layout PASS',flush=True)
        ctx.close()
    b.close()
