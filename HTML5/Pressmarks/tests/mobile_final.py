from browser_helpers import *
with sync_playwright() as p:
 b=browser(p)
 for w,h in [(320,568),(844,390)]:
  for e in [3,5]:
   c,pg,errs,_=load(b,w,h,True,2,checkpoint=e)
   for word in WORDS[e]:
    layout(pg,w,h);solve(pg,word,True)
   assert pg.locator('#panel-title').inner_text()==('The Hill Country' if e==3 else 'The Evening Gazette');next_edition(pg,e,True)
   assert (pg.locator('#issue-title').inner_text()=='The Workshop Review' if e==3 else pg.locator('#panel-title').inner_text()=='Hot off the press')
   assert not errs
   print(f'PASS {w}x{h} touch edition {e+1}, six words including {WORDS[e][-1]} ({len(WORDS[e][-1])} letters), result/continue',flush=True);c.close()
 b.close()
