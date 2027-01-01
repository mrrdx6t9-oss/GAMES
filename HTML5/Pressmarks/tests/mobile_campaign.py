from browser_helpers import *
with sync_playwright() as p:
 b=browser(p)
 for w,h in [(360,640),(320,568),(844,390)]:
  c,pg,errs,_=load(b,w,h,True,2)
  for e,words in enumerate(WORDS):
   for i,word in enumerate(words):
    layout(pg,w,h);solve(pg,word,True)
    assert ('edition restored' if i==5 else 'printed') in pg.locator('#feedback').inner_text().lower(),(w,h,e,i)
   next_edition(pg,e,True,fail=e==3)
  assert pg.locator('#panel-title').inner_text()=='Hot off the press'
  assert not errs
  print(f'PASS {w}x{h} touch all 36 words, every clue layout and natural ad close/failure; no page errors',flush=True);c.close()
 b.close()
