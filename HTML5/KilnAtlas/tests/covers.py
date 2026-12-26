from browser_helpers import *
from PIL import Image
with sync_playwright() as pw:
 b=browser(pw)
 for name,w,h,touch,i in [('kiln-atlas-square',800,800,False,2),('kiln-atlas-portrait',1080,1920,True,3),('kiln-atlas-landscape',1920,1080,False,5)]:
  ctx,pg,errors=load(b,w,h,touch=touch,checkpoint=i)
  o=order(pg,i)
  for m in o['path'][:3]: make_move(pg,m,touch)
  pg.wait_for_timeout(420);check_layout(pg,w,h);assert not errors,errors
  out=ROOT/'promo'/f'{name}.jpg'
  pg.screenshot(path=str(out),type='jpeg',quality=87,animations='disabled')
  with Image.open(out) as im:assert im.size==(w,h)
  print(name,w,h,out.stat().st_size,flush=True);ctx.close()
 b.close()
