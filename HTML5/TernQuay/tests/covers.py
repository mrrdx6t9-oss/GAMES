from browser_helpers import *
from PIL import Image
with sync_playwright() as pw:
 b=browser(pw)
 for name,w,h,dpr in [('square',800,800,1),('portrait',360,640,3),('landscape',960,540,2)]:
  c,pg,errors,t=load(b,w,h,name=='portrait',dpr,checkpoint=3)
  for a in plan(pg,3)['actions'][:3]:move(pg,a)
  pg.wait_for_timeout(280);layout(pg,w,h);assert not errors
  raw=ROOT/'qa'/('preview-'+name+'.png');pg.screenshot(path=str(raw));img=Image.open(raw).convert('RGB');assert img.size==(w*dpr,h*dpr)
  dest=ROOT/'promo'/('tern-quay-'+name+'.jpg');img.save(dest,quality=93,optimize=True);print(name,w*dpr,h*dpr,dest.stat().st_size,flush=True);c.close()
 b.close()
