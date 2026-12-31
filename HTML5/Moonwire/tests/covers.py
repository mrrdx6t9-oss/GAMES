from browser_helpers import *
from PIL import Image
with sync_playwright() as pw:
 b=browser(pw)
 for name,w,h,d,touch in [('square',800,800,1,False),('portrait',360,640,3,True),('landscape',960,540,2,False)]:
  c,pg,errors,t=load(b,w,h,touch,d,checkpoint=3);lock(pg,touch,True)
  for j in range(3):lock(pg,touch,center=False)
  layout(pg,w,h)
  pg.locator('.channel.chosen.onband').wait_for(timeout=20000)
  pg.screenshot(path=str(ROOT/'qa'/('preview-'+name+'.png')))
  im=Image.open(ROOT/'qa'/('preview-'+name+'.png')).convert('RGB');im.save(ROOT/'promo'/('moonwire-'+name+'.jpg'),quality=90,subsampling=0)
  print(name,*im.size,(ROOT/'promo'/('moonwire-'+name+'.jpg')).stat().st_size,flush=True);assert not errors,errors;c.close()
 b.close()
