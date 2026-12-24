from pathlib import Path
import os,time
ROOT=Path(__file__).resolve().parents[1]
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8812')
CHROME=os.environ.get('CHROME','/tmp/pg24-chrome/chromium')
MOCK=(ROOT/'tests/mock-bridge.js').read_text()
def browser(p):
    return p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
def load(b,w,h,touch=False,mock=True,dpr=1):
    ctx=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=dpr)
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    if mock:pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK))
    else:pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE+'/') else r.abort())
    pg.goto(BASE,wait_until='domcontentloaded')
    pg.locator('#sky').wait_for()
    if mock:pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
    return ctx,pg,errs
def field(pg,y,x=.20):
    box=pg.locator('#sky').bounding_box();h=box['height']
    top=min(124,max(73,h*.206));bottom=h-min(35,h*.09)
    if bottom-top<70:top=max(12,bottom-70)
    return box['x']+box['width']*x,box['y']+top+y*(bottom-top)
def aim(pg,y,touch=False,launch=False):
    x,yy=field(pg,y)
    if touch:pg.touchscreen.tap(x,yy)
    elif launch:pg.mouse.click(x,yy)
    else:pg.mouse.move(x,yy)
def check_layout(pg,w,h):
    for el in ['#sky','#sound','#help','#pause','#route-name','#score','#pass-count','#dots']:
        bb=pg.locator(el).bounding_box()
        assert bb and bb['x']>=-1 and bb['y']>=-1 and bb['x']+bb['width']<=w+1 and bb['y']+bb['height']<=h+1,(w,h,el,bb)
    assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1')
    assert pg.evaluate("document.querySelector('canvas').width*document.querySelector('canvas').height")<=2810000
def wait_ring(pg,i):
    pg.wait_for_function("(i)=>document.querySelector('#passed-label').textContent===i+' / 15 rings'",arg=i,timeout=12000)
