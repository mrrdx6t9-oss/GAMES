from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw);c,pg,errs=load(b,360,640,True,dpr=3)
 # Actual CDP touch long-press and tap: board remains stable and text unselected.
 pin=pg.locator('.pin').first.bounding_box();x=pin['x']+pin['width']/2;y=pin['y']+pin['height']/2
 cdp=c.new_cdp_session(pg)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
 pg.wait_for_timeout(600)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 assert pg.evaluate('getSelection().toString()')==''
 o=order(pg,0);make_move(pg,o['path'][0],True);state=board(pg)
 pg.locator('#goal-open').tap();assert pg.locator('#blueprint-layer').is_visible()
 assert pg.locator('#blueprint-large .tile').evaluate_all('(nodes)=>nodes.map(n=>Number(n.dataset.value))')==o['target']
 pg.locator('#blueprint-close').tap();assert board(pg)==state
 # Controlled hidden event: verify controls disabled, unchanged state and resumed.
 pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))")
 assert pg.locator('#turn-left').is_disabled();assert board(pg)==state
 pg.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
 assert pg.locator('#turn-left').is_enabled();assert board(pg)==state
 pg.set_viewport_size({'width':740,'height':360});check_layout(pg,740,360);assert board(pg)==state
 pg.set_viewport_size({'width':360,'height':640});check_layout(pg,360,640);assert board(pg)==state
 pg.locator('#pause').tap();pg.locator('#retry').tap();assert board(pg)==o['board'];assert pg.locator('#moves').inner_text()=='0'
 assert pg.evaluate("window.__calls.some(x=>x[0]==='analytics'&&x[1]==='progression_failed'&&x[2].reason==='restart')")
 assert not errs,errs;c.close()
 # Keyboard selection and turns. Manual nextTrace path is played with keyboard.
 c,pg,errs=load(b,1280,800)
 o=order(pg,0);s=pg.locator('.pin.selected');r=int(s.get_attribute('data-r'));col=int(s.get_attribute('data-c'))
 for m in o['path']:
  for k in ['ArrowDown']*(m['row']-r) + ['ArrowUp']*(r-m['row']) + ['ArrowRight']*(m['col']-col)+['ArrowLeft']*(col-m['col']):pg.keyboard.press(k)
  r,col=m['row'],m['col'];pg.keyboard.press('e' if m['dir']==1 else 'q')
 assert pg.locator('#result-layer').is_visible();assert board(pg)==o['target'];assert not errs,errs;c.close()
 # Platform-muted startup/reload.
 c,pg,errs=load(b,800,800,muted_host=True);assert pg.locator('#sound').get_attribute('aria-pressed')=='true'
 pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#sound').get_attribute('aria-pressed')=='true';assert not errs,errs;c.close()
 print('Long press, touch, full target inspect/close, hidden freeze/resume, rotation preserves board, restart, keyboard-only first commission, platform mute startup/reload PASS. See separate measured audio playback test.')
 b.close()
