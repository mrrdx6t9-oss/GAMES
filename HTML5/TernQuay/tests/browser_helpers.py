from pathlib import Path
import os,time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];BASE=os.environ.get('GAME_URL','http://127.0.0.1:8830');CHROME=os.environ.get('CHROME','/usr/bin/chromium')
MOCK=(ROOT/'tests/mock-bridge.js').read_text()
def browser(p):return p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
def load(b,w,h,touch=False,dpr=1,mock=True,checkpoint=None,audio=False,muted_host=False):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=dpr);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 if checkpoint is not None:pg.add_init_script("sessionStorage.setItem('tern-quay-test-only',JSON.stringify({tern_quay_progress:JSON.stringify({next:"+str(checkpoint)+",best:[]})}))")
 if audio:pg.add_init_script("(()=>{const A=window.Audio;window.__media=[];window.Audio=function(...a){const v=new A(...a);__media.push(v);return v};window.Audio.prototype=A.prototype})()")
 if mock:pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK.replace('isAudioEnabled:true','isAudioEnabled:false') if muted_host else MOCK))
 else:pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE+'/') else r.abort())
 t=time.monotonic();pg.goto(BASE,wait_until='domcontentloaded');pg.locator('#harbor').wait_for(timeout=20000)
 if mock:pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')",timeout=20000)
 else:pg.wait_for_function("!document.querySelector('#send').disabled",timeout=20000)
 return c,pg,errors,time.monotonic()-t
def plan(pg,i):
 return pg.evaluate("""async i=>{let m=await import('./model.mjs'),s=m.startShift(i),actions=[];while(!s.done&&s.turn<200){let g=m.greedy(s);if(g){m.dispatch(s,g.id,g.b);actions.push({id:g.id,b:g.b,complete:s.complete,fuel:s.fuel,turn:s.turn})}else{m.advance(s);actions.push({wait:true,complete:s.complete,fuel:s.fuel,turn:s.turn})}}return {actions,complete:s.complete,fuel:s.fuel,score:s.score,success:m.success(s)}}""",i)
def click(pg,selector,touch=False):
 el=pg.locator(selector);el.tap() if touch else el.click()
def move(pg,a,touch=False):
 if a.get('wait'):click(pg,'#wait',touch)
 else:
  click(pg,f'[data-order="{a["id"]}"]',touch);click(pg,f'[data-boat="{a["b"]}"]',touch);assert pg.locator('#send').is_enabled();click(pg,'#send',touch)
 assert pg.locator('#fuel').inner_text()==str(a['fuel'])
 assert int(pg.locator('#delivered').inner_text().split('/')[0])==a['complete']
def layout(pg,w,h):
 for sel in ['header','main','.chart','.dispatch','.map','#log','#orders','#fleet','#detail','footer','#wait','#send']:
  e=pg.locator(sel);r=e.bounding_box();assert r and r['width']>0 and r['height']>0 and r['x']>=-1 and r['y']>=-1 and r['x']+r['width']<=w+1 and r['y']+r['height']<=h+1,(sel,w,h,r)
 assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1')
 # Verify each card's text and bottom status are not clipped.
 clipped=pg.locator('.order,.vessel').evaluate_all("(nodes)=>nodes.filter(el=>el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollHeight,el.clientHeight])")
 assert not clipped,clipped
