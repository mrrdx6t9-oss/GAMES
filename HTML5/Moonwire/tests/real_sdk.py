from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors,t=load(b,1280,800,mock=False)
 lock(pg,first=True);assert pg.locator('#score').inner_text()!='0';assert not errors,errors
 print(f'Unmodified local SDK + nonlocal HTTP denied, ready {t:.2f}s, real first lock PASS')
 b.close()
