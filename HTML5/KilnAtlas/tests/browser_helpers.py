from pathlib import Path
import os,time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8825')
CHROME=os.environ.get('CHROME','/usr/bin/chromium')
MOCK=(ROOT/'tests/mock-bridge.js').read_text()
def browser(p): return p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
def load(b,w,h,touch=False,mock=True,dpr=1,checkpoint=None,muted_host=False):
 ctx=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=dpr)
 pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 if checkpoint is not None:
  pg.add_init_script("sessionStorage.setItem('kiln-atlas-test-only',JSON.stringify({kiln_atlas_progress:JSON.stringify({next:"+str(checkpoint)+",best:[null,null,null,null,null,null]})}))")
 if mock:
  body=MOCK.replace('isAudioEnabled:true','isAudioEnabled:false') if muted_host else MOCK
  pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=body))
 else: pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE+'/') else r.abort())
 pg.goto(BASE,wait_until='domcontentloaded');pg.locator('#board').wait_for()
 if mock:pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
 return ctx,pg,errors
def order(pg,i):
 return pg.evaluate("""async i=>{let m=await import('./model.mjs');let o=m.makeOrder(i);return {n:o.n,path:o.path.slice().reverse().map(p=>({row:p.row,col:p.col,dir:-p.dir})),target:o.target,board:o.board}}""",i)
def select(pg,r,c,touch=False):
 pin=pg.locator(f'.pin[data-r="{r}"][data-c="{c}"]')
 if touch:pin.tap()
 else:pin.click()
def turn(pg,dir,touch=False):
 button=pg.locator('#turn-right' if dir==1 else '#turn-left')
 if touch:button.tap()
 else:button.click()
def make_move(pg,m,touch=False):
 select(pg,m['row'],m['col'],touch);turn(pg,m['dir'],touch)
def board(pg):
 return pg.locator('#tiles .tile').evaluate_all('(els)=>els.map(e=>Number(e.dataset.value))')
def check_layout(pg,w,h):
 for el in ['#board','#goal','#sound','#pause','#help','#order-name','#matched','#turn-left','#turn-right','#undo','#trace','#instruction']:
  b=pg.locator(el).bounding_box();assert b and b['width']>0 and b['height']>0 and b['x']>=-1 and b['y']>=-1 and b['x']+b['width']<=w+1 and b['y']+b['height']<=h+1,(el,w,h,b)
 assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1')
 # The game board must not overlap the goal or the controls.
 a=pg.locator('#board').bounding_box();g=pg.locator('#goal').bounding_box();c=pg.locator('.controls').bounding_box()
 def overlap(a,b):return a['x']<b['x']+b['width'] and a['x']+a['width']>b['x'] and a['y']<b['y']+b['height'] and a['y']+a['height']>b['y']
 caption=pg.locator('#instruction').bounding_box()
 assert not overlap(a,g) and not overlap(a,c) and not overlap(a,caption),(w,h,a,g,c,caption)
