from browser_helpers import *
with sync_playwright() as p:
 b=browser(p)
 for w,h,touch,dpr in [(1440,900,False,1),(960,540,False,2),(800,800,False,1),(390,844,True,2),(320,568,True,2),(844,390,True,2)]:
  c,pg,errs,load_s=load(b,w,h,touch,dpr)
  layout(pg,w,h)
  start=time.monotonic();solve(pg,'PEAR',touch,keyboard=not touch)
  assert 'PEAR printed' in pg.locator('#feedback').inner_text()
  first=time.monotonic()-start;assert first<10
  layout(pg,w,h);assert not errs,errs
  print(f'{w}x{h} touch={touch} DPR={dpr} ready={load_s:.3f}s first word input={first:.3f}s',flush=True);c.close()
 b.close()
