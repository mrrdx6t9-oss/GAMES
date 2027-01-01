from pathlib import Path
import os,time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8833')
CHROME=os.environ.get('CHROME','/usr/bin/chromium')
MOCK=(ROOT/'tests/mock-bridge.js').read_text()
WORDS=[['PEAR','BREAD','HONEY','BASKET','PEPPER','APRICOT'],['MOSS','PETAL','FERN','CLOVER','ORCHID','LAVENDER'],['TIDE','OAR','ANCHOR','COMPASS','LAGOON','SEAGULL'],['RIDGE','CABIN','CANYON','PEBBLE','SUMMIT','WATERFALL'],['FILE','CHISEL','THREAD','MORTAR','SPINDLE','TAPESTRY'],['LUNA','COMET','ECLIPSE','ORBIT','NEBULA','TWILIGHT']]
def browser(p):return p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
def load(b,w,h,touch=False,dpr=1,mock=True,checkpoint=None,audio=False,muted_host=False):
 c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=dpr)
 pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 if checkpoint is not None:pg.add_init_script("if (!sessionStorage.getItem('pressmarks-test-only')) sessionStorage.setItem('pressmarks-test-only',JSON.stringify({pressmarks_progress:JSON.stringify({next:"+str(checkpoint)+",bests:[]})}))")
 if audio:pg.add_init_script("(()=>{const A=window.Audio;window.__media=[];window.Audio=function(...a){const v=new A(...a);__media.push(v);return v};window.Audio.prototype=A.prototype})()")
 if mock:pg.route('**/playgama-bridge.js',lambda r:r.fulfill(status=200,content_type='application/javascript',body=MOCK.replace('isAudioEnabled:true','isAudioEnabled:false') if muted_host else MOCK))
 else:pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE+'/') else r.abort())
 t=time.monotonic();pg.goto(BASE,wait_until='domcontentloaded');pg.locator('#clue').wait_for(timeout=20000)
 if mock:pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')",timeout=20000)
 else:pg.wait_for_function("!document.querySelector('#hint').disabled",timeout=20000)
 return c,pg,errors,time.monotonic()-t
def click(pg,sel,touch=False):
 el=pg.locator(sel);el.tap() if touch else el.click()
def solve(pg,word,touch=False,paced=False,keyboard=False):
 anchor=pg.locator('.slot.anchor').evaluate("(b)=>Array.from(b.parentNode.children).indexOf(b)")
 # Clue reading and letter placement are controlled active windows, not real-user estimates.
 t=time.monotonic()
 if paced:pg.wait_for_timeout(2300)
 for i,l in enumerate(word):
  if i==anchor:continue
  if keyboard:pg.keyboard.press(l)
  else:click(pg,f'.type[data-letter="{l}"]:not(:disabled) >> nth=0',touch)
  if paced:pg.wait_for_timeout(1050)
 if paced:
  wait=max(0,9.65-(time.monotonic()-t));pg.wait_for_timeout(round(wait*1000))
 if keyboard:pg.keyboard.press('Enter')
 else:click(pg,'#check',touch)
def next_edition(pg,e,touch=False,fail=False):
 click(pg,'#primary',touch)
 if e in [1,3,5]:pg.wait_for_function("window.__calls.some(x=>x[0]==='ad') && !document.querySelector('#host-status').hidden");pg.evaluate("window.__adDone('failed')" if fail else "window.__adDone('closed')")
def layout(pg,w,h):
 for sel in ['header','main','.gazette','.compose','#plate','#clue','#stick','#rack','.actions','#feedback']:
  el=pg.locator(sel);r=el.bounding_box();assert r and r['width']>0 and r['height']>0 and r['x']>=-1 and r['y']>=-1 and r['x']+r['width']<=w+1 and r['y']+r['height']<=h+1,(sel,w,h,r)
 assert pg.evaluate('document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1')
 for sel in ['.gazette','.compose','.stick','.type-tray','.actions']:
  bad=pg.locator(sel).evaluate_all("(nodes)=>nodes.filter(el=>el.scrollHeight>el.clientHeight+3||el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.scrollHeight,el.clientHeight,el.scrollWidth,el.clientWidth])")
  assert not bad,(sel,w,h,bad)
