from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors,t=load(b,1280,800,mock=False)
 move(pg,plan(pg,0)['actions'][0]);assert not errors,errors
 assert pg.evaluate("typeof window.bridge.initialize==='function'")
 print(f'Unmodified SDK startup with all nonlocal HTTP denied, first actual dispatch, ready {t:.2f}s PASS.')
 b.close()
