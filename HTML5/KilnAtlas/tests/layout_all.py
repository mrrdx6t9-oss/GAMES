from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw)
 for w,h,touch in [(320,568,True),(740,360,True),(800,800,False),(1080,1920,True)]:
  for i in range(6):
   c,pg,errs=load(b,w,h,touch,checkpoint=i)
   check_layout(pg,w,h);o=order(pg,i)
   assert len(pg.locator('#pins button').all())==(o['n']-1)**2
   pg.locator('#goal-open').click();bb=pg.locator('#blueprint-large').bounding_box();assert bb and bb['width']>60 and bb['y']>=0 and bb['y']+bb['height']<=h+1,(w,h,i,bb)
   pg.locator('#blueprint-close').click();make_move(pg,o['path'][0],touch);assert board(pg)!=o['board'];assert not errs,errs
   c.close()
  print(f'{w}x{h}: all six commissions, correct pin count, full blueprint dialog and real first move PASS',flush=True)
 b.close()
