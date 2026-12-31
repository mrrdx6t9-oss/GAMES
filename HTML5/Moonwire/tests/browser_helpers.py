from pathlib import Path
import os,time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];BASE=os.environ.get('GAME_URL','http://127.0.0.1:8832');CHROME=os.environ.get('CHROME','/usr/bin/chromium')
MOCK=(ROOT/'tests/mock-bridge.js').read_text()
def browser(p):return p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
def load(b,w,h,touch=False,dpr=1,mock=True,checkpoint=None,audio=False,muted_host=False):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=dpr);pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 if checkpoint is not None:pg.add_init_script("if (!sessionStorage.getItem('moonwire-test-only')) sessionStorage.setItem('moonwire-test-only',JSON.stringify({moonwire_progress:JSON.stringify({next:"+str(checkpoint)+",bests:[]})}))")
 if audio:pg.add_init_script("(()=>{const A=window.Audio;window.__media=[];window.Audio=function(...a){const v=new A(...a);__media.push(v);return v};window.Audio.prototype=A.prototype})()")
 if mock:pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK.replace('isAudioEnabled:true','isAudioEnabled:false') if muted_host else MOCK))
 else:pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE+'/') else r.abort())
 t=time.monotonic();pg.goto(BASE,wait_until='domcontentloaded');pg.locator('#dial').wait_for(timeout=20000)
 if mock:pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')",timeout=20000)
 else:pg.wait_for_function("!document.querySelector('.channel.chosen').disabled",timeout=20000)
 return c,pg,errors,time.monotonic()-t
def click(pg,sel,touch=False):
 el=pg.locator(sel);el.tap() if touch else el.click()
def lock(pg,touch=False,first=False,center=True):
 count=int(pg.locator('#progress').inner_text().split('/')[0])
 if not first:
  selector='.channel.chosen.perfect-band' if center else '.channel.chosen.onband'
  pg.locator(selector).wait_for(state='visible',timeout=12000)
  if center:pg.wait_for_timeout(90)
 else:selector='.channel.chosen'
 click(pg,selector,touch)
 pg.wait_for_function('(count)=>Number(document.querySelector("#progress").textContent.split("/")[0])===count+1',arg=count,timeout=1800)
def layout(pg,w,h):
 for sel in ['header','main','.receiver','.control','.dial','.readout','.packet','.tape-wrap','.channel-bank','#stations']:
  el=pg.locator(sel);r=el.bounding_box();assert r and r['width']>0 and r['height']>0 and r['x']>=-1 and r['y']>=-1 and r['x']+r['width']<=w+1 and r['y']+r['height']<=h+1,(sel,w,h,r)
 assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1')
 # Every visible element contained in its own panel; internal panel text not clipped.
 for sel in ['.receiver','.control','.packet','.channel','.readout']:
  bad=pg.locator(sel).evaluate_all("(nodes)=>nodes.filter(el=>el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollHeight,el.clientHeight,el.scrollWidth,el.clientWidth])")
  assert not bad,(sel,w,h,bad)
