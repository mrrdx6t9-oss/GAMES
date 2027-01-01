from browser_helpers import *
from PIL import Image
with sync_playwright() as p:
 b=browser(p)
 for name,w,h,touch,dpr,e in [('square',800,800,False,1,0),('portrait',360,640,True,3,2),('landscape',960,540,False,2,1)]:
  c,pg,errs,_=load(b,w,h,touch,dpr,checkpoint=e)
  for word in WORDS[e][:3]:solve(pg,word,touch,keyboard=not touch)
  layout(pg,w,h)
  # Capture the actual active fourth clue, with part of a typeset word and three inked panels.
  word=WORDS[e][3];anchor=pg.locator('.slot.anchor').evaluate("(b)=>Array.from(b.parentNode.children).indexOf(b)")
  for i,l in enumerate(word):
   if i==anchor:continue
   click(pg,f'.type[data-letter="{l}"]:not(:disabled) >> nth=0',touch)
   if i>=1:break
  pg.wait_for_timeout(250)
  path=ROOT/'qa'/('preview-'+name+'.png');pg.screenshot(path=str(path),animations='disabled')
  out=ROOT/'promo'/('pressmarks-'+name+'.jpg')
  im=Image.open(path).convert('RGB');im.save(out,quality=92,optimize=True)
  print(name,im.size,out.stat().st_size,pg.locator('#issue-title').inner_text(),pg.locator('#clue').inner_text(),flush=True)
  assert not errs,errs;c.close()
 b.close()
