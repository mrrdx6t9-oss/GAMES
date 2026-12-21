import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 p=b.new_page(has_touch=True,is_mobile=True)
 p.on('pageerror',lambda e:print(e))
 p.route('**/playgama-bridge.js',lambda r:r.fulfill(body='window.bridge={initialize:async()=>{throw Error("Layout-only test")}}',content_type='text/javascript'))
 p.goto('http://127.0.0.1:8123/dist/')
 p.wait_for_selector('.selector')
 failures=[]
 for w,h in [(320,568),(360,640),(412,915),(375,812),(390,844),(480,640),(600,640),(640,640),(1024,768),(800,600),(960,540),(800,450),(812,375),(568,320),(640,360),(844,390),(1280,720),(1920,1080),(1024,1024),(2560,1080),(320,320),(320,480),(1366,768),(500,480),(650,540),(980,910)]:
  p.set_viewport_size({'width':w,'height':h})
  overlaps=p.evaluate("""()=>{
  const items=[...document.querySelectorAll('button,.identity,h2,.record,.meta')].filter(e=>e.offsetWidth)
  const errs=[]
  for(let a of items){
   let x=a.getBoundingClientRect()
   if(x.left<0||x.top<0||x.right>innerWidth+1||x.bottom>innerHeight+1)errs.push(a.dataset.act||a.className)
   for(let b of items.slice(items.indexOf(a)+1)){
    let y=b.getBoundingClientRect()
    if(Math.min(y.right,x.right)-Math.max(x.left,y.left)>2&&Math.min(y.bottom,x.bottom)-Math.max(x.top,y.top)>2)errs.push([a.dataset.act||a.className,b.dataset.act||b.className])
   }
  }return errs}""")
  if overlaps:
   failures.append((w,h,overlaps))
   p.screenshot(path='/tmp/size%d-%d.jpg'%(w,h))
 b.close();assert not failures,failures;print('All 26 menu layouts passed')
