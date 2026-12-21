"""Local deterministic game-flow test. Playwright + Chromium, test-only Bridge transport.
Normal GPU draws are covered separately in visual tests. Suppress draw calls here to
advance the physics clock quickly even on machines running software WebGL.
"""
from playwright.sync_api import sync_playwright
import os,sys,json
from pathlib import Path
root=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8123/dist/'
mock="""
const handlers={},events=[],messages=[],ops=[];
let stored=window.name?JSON.parse(window.name):null;
let ads=0;
const bridge=window.bridge={
 initialize:async()=>{ops.push('initialize')},setGameLoadingProgress:n=>ops.push(n),
 EVENT_NAME:{AUDIO_STATE_CHANGED:'audio',PAUSE_STATE_CHANGED:'pause',INTERSTITIAL_STATE_CHANGED:'ad'},
 platform:{language:'en',isAudioEnabled:true,on:(k,f)=>handlers[k]=f,sendMessage:k=>messages.push(k)},
 storage:{get:async k=>{ops.push('load');return [stored]},set:async(k,v)=>{stored=v[0];window.name=JSON.stringify(stored);ops.push('save')}},
 analytics:{send:(k,v)=>events.push([k,v])},
 advertisement:{isInterstitialSupported:true,on:(k,f)=>handlers[k]=f,showInterstitial:()=>{ads++;handlers.ad('loading');handlers.ad('opened')}}
};
"""
clock="""
window.testFrames=[];window.testTime=1000;
window.requestAnimationFrame=fn=>testFrames.push(fn)
window.advance=(frames,delta=100)=>{for(let i=0;i<frames;i++){testTime+=delta;let c=testFrames.splice(0);for(let fn of c)fn(testTime)}};
for (let k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear'])WebGL2RenderingContext.prototype[k]=function(){}
window.sounds=[];let A=Audio;window.Audio=function(...args){let a=new A(...args);sounds.push(a);return a}
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for mobile in [False,True]:
  p=b.new_page(viewport={'width':640,'height':360},has_touch=mobile,is_mobile=mobile)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/playgama-bridge.js',lambda r:r.fulfill(body=mock,content_type='text/javascript'))
  p.add_init_script(clock)
  ev=p.evaluate
  def act(id):ev("id=>document.querySelector('[data-act='+id+']').click()",id)
  def ready():
   p.wait_for_selector('.selector',state='attached',timeout=40000)
   ev('advance(2)');assert ev('messages[0]')=='game_ready'
   assert ev("ops.indexOf('load')<ops.indexOf(100)")
  p.goto(root);ready()
  act('color3');act('start')
  if not mobile:p.keyboard.up('w');p.keyboard.down('w')
  ev('advance(65)');assert int(p.locator('#speed').text_content())>40
  timer=p.locator('#timer').text_content()
  ev("handlers.pause(true);advance(15)");assert p.locator('#timer').text_content()==timer
  assert ev('sounds.every(a=>a.paused)')
  ev("handlers.pause(false);advance(4);handlers.audio(false);advance(2)")
  assert ev('sounds.every(a=>a.paused)')
  ev("handlers.audio(true)")
  act('pause');act('options');act('quality');act('close');act('resume')
  if not mobile:p.keyboard.up('w');p.keyboard.down('w')
  ev('advance(800)')
  print('race',mobile,ev('[messages,ads,events.map(e=>e[0]),document.querySelector("main").className]'),errors,flush=True)
  assert ev('ads===1&&document.querySelector("main").inert&&sounds.every(a=>a.paused)')
  assert ev('JSON.parse(stored).best[0]>0')
  ev("handlers.ad('closed')");assert ev('!document.querySelector("main").inert')
  act('home');act('trial');act('next');act('start')
  if not mobile:p.keyboard.up('w');p.keyboard.down('w')
  ev('advance(920)')
  assert ev('ads===2')
  ev("handlers.ad('failed')");assert ev('!document.querySelector("main").inert')
  act('home')
  p.reload();ready()
  assert ev('JSON.parse(stored).times[1]>0&&JSON.parse(stored).paint===3')
  assert ev("document.querySelector('.route h2').textContent==='Ember Pass'")
  assert not errors,errors
  print('PASS',mobile,flush=True)
  p.close()
 b.close()
