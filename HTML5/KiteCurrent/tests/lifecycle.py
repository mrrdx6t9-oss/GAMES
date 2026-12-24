from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=browser(p)
    ctx,pg,errors=load(b,360,640,True,dpr=2)
    # Actual Chromium touch input, including movement and long press.
    aim(pg,.5,True,True)
    wait_ring(pg,1)
    x,y=field(pg,.5);xx,yy=field(pg,.35)
    cdp=ctx.new_cdp_session(pg)
    def dispatch(kind,points):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    dispatch('touchStart',[{'x':x,'y':y,'id':1}]);pg.wait_for_timeout(550)
    dispatch('touchMove',[{'x':xx,'y':yy,'id':1}]);pg.wait_for_timeout(250);dispatch('touchEnd',[])
    wait_ring(pg,2);assert pg.locator('#pass-count').inner_text().startswith('2 /')
    assert pg.evaluate('window.getSelection().toString()')==''
    pg.locator('#pause').click()
    count=pg.locator('#passed-label').inner_text();pg.wait_for_timeout(600);assert pg.locator('#passed-label').inner_text()==count
    pg.locator('#resume').click()
    # A controlled visibility-change injection tests the app handler. The
    # real browser background/tab system and audible audio remain unverified.
    pg.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))}""")
    frozen=pg.locator('#passed-label').inner_text();pg.wait_for_timeout(4100)
    assert pg.locator('#passed-label').inner_text()==frozen
    pg.evaluate("""()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}""")
    # Mute is saved through the Bridge mock and reapplied after reload.
    pg.locator('#sound').click();assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
    pg.wait_for_function("window.__calls.some(x=>x[0]==='set')")
    pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
    assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
    assert not errors,errors
    print('Actual touch drag, 550ms long press/no text selection, pause, injected hidden-state freeze, Bridge mock mute persistence PASS.')
    ctx.close()
    # Test host mute from startup, independent of the player's saved mute.
    ctx=b.new_context(viewport={'width':800,'height':800});pg=ctx.new_page()
    pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK.replace('isAudioEnabled:true','isAudioEnabled:false')))
    pg.goto(BASE);pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
    assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
    pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
    assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
    print('Platform-muted startup and reload control state PASS (no audio clips in WIP).')
    b.close()
