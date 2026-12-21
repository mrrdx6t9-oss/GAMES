"""Exercise real browser input and rendering using a Bridge test double."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
ROOT=Path(__file__).resolve().parents[1]
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/'
MOCK="""(()=>{
 const h={},a={},log=[],save={};
 window.qa={log,save,platform:(n,v)=>h[n]?.(v),ad:(v)=>{bridge.advertisement.interstitialState=v;a.interstitial?.(v)},nextAd:'closed'};
 const key='tideglass_v1';
 window.bridge={EVENT_NAME:{AUDIO_STATE_CHANGED:'audio',PAUSE_STATE_CHANGED:'pause',INTERSTITIAL_STATE_CHANGED:'interstitial'},
 initialize:async()=>{log.push(['initialize'])},
 setGameLoadingProgress:n=>log.push(['progress',n]),
 platform:{language:'en',isAudioEnabled:true,on:(n,f)=>h[n]=f,sendMessage:(n,v)=>{log.push([n,v])}},
 storage:{get:async(keys)=>{log.push(['get',keys]);return keys.map(k=>window.__qaSave?.[k]??null)},set:async(keys,values)=>{log.push(['set',keys]);keys.forEach((k,i)=>save[k]=values[i]);window.__qaSave={...save};}},
 advertisement:{isInterstitialSupported:true,interstitialState:'closed',on:(n,f)=>a[n]=f,showInterstitial:()=>{log.push(['ad']);qa.ad('loading');setTimeout(()=>{if(qa.nextAd==='closed'){qa.ad('opened');qa.platform('pause',true);qa.platform('audio',false)}setTimeout(()=>{qa.ad(qa.nextAd);qa.platform('pause',false);qa.platform('audio',true)},180)},80)}}
 };
})();"""
def prep(page, saved=None):
 page.set_default_timeout(15000)
 if saved: page.add_init_script('window.__qaSave='+json.dumps(saved))
 page.route('https://bridge.playgama.com/**',lambda r:r.fulfill(content_type='application/javascript',body=MOCK))
 page.goto(URL,wait_until='domcontentloaded')
 page.wait_for_selector('#board .tile')
 page.wait_for_function("qa.log.some(x=>x[0]==='game_ready')")
def solve(page, index):
 plan=page.evaluate("""async i=>{const m=await import('./puzzle.mjs');const l=m.makeLevel(i);return l.start.map((v,k)=>{let t=0;while(v!==l.solution[k]&&t<4){v=m.rotate(v);t++};return t})}""",index)
 for k,turns in enumerate(plan):
  for _ in range(turns):
   if page.locator('#next').is_visible():break
   page.locator(f'.tile[data-index="{k}"]').click()
 page.wait_for_selector('#next',state='visible')
def geometry(page):
 data=page.evaluate("""()=>{let b=board.getBoundingClientRect(),f=document.querySelector('footer').getBoundingClientRect(),s=status;return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,w:innerWidth,h:innerHeight,foot:f.bottom,scroll:document.documentElement.scrollHeight,tile:document.querySelector('.tile').getBoundingClientRect().width}}""")
 assert data['x']>=0 and data['y']>=0 and data['right']<=data['w'] and data['bottom']<=data['h'],data
 assert data['foot']<=data['h']+1 and data['scroll']<=data['h']+1,data
 return data
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 errors=[]
 page=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
 page.on('pageerror',lambda e:errors.append(str(e)))
 prep(page)
 assert page.evaluate("qa.log[0][0]==='initialize' && qa.log.filter(x=>x[0]==='get').length===1 && qa.log.findIndex(x=>x[0]==='game_ready')>qa.log.findIndex(x=>x[0]==='progress'&&x[1]===100)")
 geometry(page)
 print('Opening geometry OK',flush=True)
 page.locator('.tile:not(:disabled)').first.click()
 assert page.locator('#moves').inner_text()=='1'
 page.locator('#undo').click(); assert page.locator('#moves').inner_text()=='0'
 page.locator('#hint').click();assert page.locator('.hinted').count()==1
 page.locator('#reset').click();assert page.locator('.hinted').count()==0
 page.evaluate("qa.platform('pause',true)");page.wait_for_selector('#pauseLayer',state='visible')
 page.evaluate("qa.platform('pause',false)");page.wait_for_selector('#pauseLayer',state='hidden')
 page.locator('#sound').click();assert page.locator('#sound').inner_text()=='Sound off'
 page.wait_for_function("qa.log.some(x=>x[0]==='set')")
 solve(page,0)
 print('First solve OK',flush=True)
 page.wait_for_function("JSON.parse(qa.save.tideglass_v1).unlocked===1")
 page.locator('#next').click();page.wait_for_selector('#pauseLayer',state='visible');page.wait_for_selector('#pauseLayer',state='hidden')
 page.wait_for_function("document.getElementById('chapter').textContent.includes('02')")
 page.evaluate("qa.nextAd='failed'")
 solve(page,1)
 print('Second solve OK',flush=True)
 page.locator('#next').click();page.wait_for_function("document.getElementById('chapter').textContent.includes('03')")
 saved=page.evaluate('qa.save')
 assert json.loads(saved['tideglass_v1'])['unlocked']==2
 page.close()
 page=browser.new_page(viewport={'width':1440,'height':900})
 page.on('pageerror',lambda e:errors.append(str(e)));prep(page,saved)
 assert '03' in page.locator('#chapter').inner_text()
 assert page.locator('#sound').inner_text()=='Sound off'
 page.evaluate("qa.platform('audio',false)")
 page.locator('#pause').click();page.wait_for_selector('#pauseLayer',state='visible');page.locator('#resume').click()
 page.close()
 # Endgame and 6x6 board on a narrow phone. Test final completion, atlas replay.
 endSave={'tideglass_v1':json.dumps({'unlocked':17,'medals':[3]*17+[0],'muted':False})}
 page=browser.new_page(viewport={'width':320,'height':568},has_touch=True,is_mobile=True)
 page.on('pageerror',lambda e:errors.append(str(e)))
 prep(page,endSave);g=geometry(page)
 assert page.locator('.tile').count()==36 and g['tile']>=40
 first=page.locator('.tile:not(:disabled)').first;first.tap()
 assert page.locator('#moves').inner_text()=='1'
 page.locator('#reset').click()
 # Dispatch real DOM button clicks in sequence, without Playwright animation waits.
 page.evaluate("""async()=>{const m=await import('./puzzle.mjs');const l=m.makeLevel(17);for(let k=0;k<l.start.length;k++){let v=l.start[k];while(v!==l.solution[k]){document.querySelector('.tile[data-index="'+k+'"]').click();v=m.rotate(v)}}}""")
 page.wait_for_selector('#next',state='visible')
 assert page.locator('#modalTitle').inner_text()=='The coast is alight'
 page.locator('#next').click();page.wait_for_selector('.levels',state='visible')
 page.locator('#close').click();page.locator('#map').click()
 page.locator('[data-level="0"]').click();assert '01' in page.locator('#chapter').inner_text()
 page.close();print('PASS: 6x6 board at 320x568, final beacon completion, atlas replay.')
 print('PASS: SDK startup, one batched save read, rotation, undo, hints/restart, platform pause, audio mute, completion, interstitial closed/failed, level progress, reload.')
 for w,h,touch in [(320,568,True),(390,844,True),(844,390,True),(800,800,False),(1920,1080,False),(1080,1920,True)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1)
  page.on('pageerror',lambda e:errors.append(str(e)))
  prep(page)
  g=geometry(page)
  first=page.locator('.tile:not(:disabled)').first
  if touch:first.tap()
  else:first.click()
  assert page.locator('#moves').inner_text()=='1'
  page.locator('#reset').click()
  print(f'PASS: {w}x{h}, touch={touch}, tile={g["tile"]:.1f}px, no viewport overflow.')
  page.close()
 # Gameplay captures at actual presentation sizes. Use device pixel ratio for sharp covers.
 for w,h,dpr,touch in [(800,800,1,False),(960,540,2,False),(540,960,2,True)]:
  page=browser.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=dpr)
  savedCover={'tideglass_v1':json.dumps({'unlocked':10,'medals':[3]*10+[0]*8,'muted':False})}
  page.on('pageerror',lambda e:errors.append(str(e)))
  prep(page,savedCover)
  # Play actual turns toward the solution, leaving a few unsolved joints.
  plan=page.evaluate("""async()=>{const m=await import('./puzzle.mjs');const l=m.makeLevel(10);return l.start.map((v,k)=>{let t=0;while(v!==l.solution[k]&&t<4){v=m.rotate(v);t++};return t})}""")
  candidates=[(k,t) for k,t in enumerate(plan) if t]
  for k,t in candidates[:max(1,len(candidates)-5)]:
   for _ in range(t):
    if page.locator('#next').is_visible():break
    page.locator(f'.tile[data-index="{k}"]').click()
  geometry(page)
  page.wait_for_timeout(300)
  page.screenshot(path=str(ROOT/'promo'/f'play-{w*dpr}x{h*dpr}.png'))
  page.close()
 assert not errors,errors
 print('PASS: no uncaught page errors.')
 browser.close()
