import {VERSION,ROUTES,createFlight,cleanProgress,saveResult,medals,clamp,step,drift} from './model.mjs';
import {SkyArt} from './art.mjs';
import {AudioState} from './audio.mjs';
const $=id=>document.getElementById(id);
const KEYS=['kite_current_progress','kite_current_mute'];
const view=`
<div id="app">
 <header>
  <div class="brand"><span class="emblem" aria-hidden="true"></span><div><h1>Kite Current</h1><div class="sub">Wind Relay</div></div></div>
  <div class="header-actions"><button id="sound" class="icon-btn" title="Sound" aria-label="Mute sound" aria-pressed="false"><span class="label" aria-hidden="true">♪</span></button><button id="help" class="icon-btn" aria-label="How to play" title="How to play"><span class="helpicon" aria-hidden="true">?</span></button><button id="pause" class="icon-btn" aria-label="Pause flight" title="Pause"><span class="pauseicon" aria-hidden="true"></span></button></div>
 </header>
 <main id="field">
  <canvas id="sky" tabindex="0" role="application" aria-label="Flight field: guide the kite through the hoops"></canvas>
  <div id="flight-hud">
   <div class="route-card"><div class="eyebrow" id="route-index">Route 01 / 06</div><h2 id="route-name">Amber Reach</h2><p id="route-sub">Learn the lift</p></div>
   <div class="score-card"><span class="eyebrow">Flight score</span><span class="num" id="score">0</span><span id="combo">Ready to fly</span></div>
  </div>
  <div id="start-note"><strong id="start-head">Follow the wind.</strong><p id="start-hint">Guide your kite through the hoop centers.</p><span class="action" id="launch-label">Launch flight</span></div>
  <div id="feedback" hidden aria-hidden="true"></div>
  <section id="pause-layer" class="overlay" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="pause-title"><div class="eyebrow">Flight deck</div><h2 id="pause-title">Taking a breather</h2><p id="pause-copy">Your kite is safe. Resume when you are ready.</p><div class="panel-actions"><button id="resume" class="primary">Resume flight</button><button id="retry-pause" class="secondary">Restart this route</button></div></div></section>
  <section id="help-layer" class="overlay" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="help-title"><button id="help-close" class="close" aria-label="Close instructions">×</button><div class="eyebrow">Pilot notes</div><h2 id="help-title">Ride the ribbon</h2><p id="help-controls">Move your pointer up and down to guide the kite. You can also use the arrow keys.</p><p>Pass through the center of enough hoops to unlock the next route. Wide jade hoops are safer; narrow gold hoops give double points. Streaks add a bonus.</p><p>Watch the diagonal wind streams. Later routes have stronger gusts and moving hoops. Every completed route is saved.</p><p class="quiet" id="sound-note" hidden>Audio is pending in this development build.</p><div class="panel-actions"><button id="help-ok" class="primary">Back to the sky</button></div></div></section>
  <section id="result-layer" class="overlay" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="result-title"><div class="eyebrow" id="result-kicker">Route log</div><h2 id="result-title">Route cleared</h2><p id="result-copy"></p><div class="statrow"><div class="stat">Hoops<b id="result-hits">0/15</b></div><div class="stat">Points<b id="result-score">0</b></div><div class="stat">Streak<b id="result-streak">0</b></div></div><div class="medals" id="medals"></div><div class="panel-actions"><button id="result-next" class="primary">Next route</button><button id="result-retry" class="secondary">Try route again</button></div></div></section>
 </main>
 <footer>
   <div class="goal">ROUTE GOAL<strong id="pass-count">0 / 8 hoops</strong></div>
   <div class="progress-block"><div class="routetop"><span id="passed-label">0 / 15 rings</span><span id="stage-score">Finish all 15</span></div><div class="dots" id="dots" role="group" aria-label="Ring progress"></div></div>
   <div class="wind">WIND CURRENT<strong id="wind-text">Gentle</strong><div class="wind-bar" id="wind-bar"></div></div>
 </footer>
 <p id="live" class="sr-only" aria-live="polite"></p>
</div>`;
const rounded=x=>Math.round(x*100)/100;
class Perf{
 constructor(send){this.send=send;this.frames=[];this.active=0;this.last=0;this.start=0}
 tick(now,active){
  if(!active){this.last=0;return}
  if(!this.last){this.last=now;if(!this.start)this.start=now;return}
  const dt=now-this.last;this.last=now;if(dt<=0)return;this.frames.push(dt);this.active+=dt;
  if(this.active>=30000){const a=this.frames.sort((x,y)=>x-y),q=n=>a[Math.floor((a.length-1)*n)],counts=Object.fromEntries([50,100,250,500,1000].map(n=>['frames_over_'+n+'ms',a.filter(x=>x>n).length]));
   this.send('performance_sample',{game_version:VERSION,target_fps:60,window_ms:rounded(now-this.start),active_ms:rounded(this.active),frame_count:a.length,fps_avg:rounded(a.length*1000/this.active),fps_p10:rounded(1000/q(.9)),frame_time_p50_ms:rounded(q(.5)),frame_time_p95_ms:rounded(q(.95)),frame_time_p99_ms:rounded(q(.99)),frame_time_max_ms:rounded(a.at(-1)),...counts});
   this.frames=[];this.active=0;this.start=now;
  }
 }
}
export async function boot(sdk){
 const language=sdk?sdk.platform.language:'en';document.documentElement.lang=language==='en'?language:'en';
 await new Promise((resolve,reject)=>{const css=document.createElement('link');css.rel='stylesheet';css.href='style.css';css.onload=resolve;css.onerror=reject;document.head.append(css)});
 sdk?.setGameLoadingProgress(35);
 let saved=[];try{saved=await sdk?.storage.get(KEYS)||[]}catch(e){console.warn('Saved route unavailable',e)}
 let progress=cleanProgress(saved[0]),muted=saved[1]==='1'||saved[1]===true;
 let index=Math.min(progress.index,ROUTES.length-1),f=createFlight(index),art,started=false,userPaused=false,hostPaused=sdk?.advertisement?.interstitialState==='opened',helpOpen=false,adBusy=false,adOpened=hostPaused,adResolve=null,adTimer=0,transition=false,over=progress.index===ROUTES.length,feedbackUntil=0,prev=0,pressed=new Set(),pointerId=null,visualDirty=true;
 let hostAudio=sdk?.platform?.isAudioEnabled!==false,activated=false,saveQueue=Promise.resolve(),tutorialSent=false;
 const sound=new AudioState(hostAudio,muted);
 const call=(func)=>{try{const ret=func();if(ret?.catch)ret.catch(e=>console.warn('Bridge operation failed',e))}catch(e){console.warn('Bridge operation failed',e)}};
 const send=(n,data)=>call(()=>sdk?.analytics.send(n,data));
 const msg=(n)=>call(()=>sdk?.platform.sendMessage(n,{world:'relay',level:String(index+1)}));
 function write(){if(!sdk)return;const values=[JSON.stringify(progress),muted?'1':'0'];saveQueue=saveQueue.catch(()=>{}).then(()=>sdk.storage.set(KEYS,values)).catch(e=>console.warn('Could not save route',e))}
 const perf=new Perf(send);
 document.body.innerHTML=view;
 const mobile=['mobile','tablet'].includes(sdk?.device?.type||(matchMedia('(pointer:coarse)').matches?'mobile':'desktop'));
 $('help-controls').textContent=mobile?'Tap a height on the sky, or drag your finger up and down to guide the kite.':'Move your pointer up and down to guide the kite, or hold Up and Down arrow keys.';
 $('sound-note').hidden=sound.available;art=new SkyArt($('sky'));
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{visualDirty=true}).observe($('sky'));
 window.addEventListener('resize',()=>{visualDirty=true});
 const dots=Array.from({length:15},(_,i)=>{const d=document.createElement('div');d.className='dot';d.setAttribute('aria-label','Hoop '+(i+1)+' not reached');$('dots').append(d);return d});
 const blocked=()=>userPaused||hostPaused||helpOpen||adBusy||document.hidden||transition;
 const active=()=>started&&!f.done&&!over&&!blocked();
 const notify=s=>{$('live').textContent=s};
 function audio(){sound.sync({allowed:hostAudio,muted,paused:hostPaused||adBusy||document.hidden||transition,musicPaused:blocked()||over||!started||f.done,effectsPaused:userPaused||helpOpen,activated});$('sound').setAttribute('aria-pressed',String(muted||!hostAudio));$('sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');$('sound').title=hostAudio?(muted?'Unmute sound':'Mute sound'):'Sound muted by platform';$('sound').querySelector('.label').textContent=(muted||!hostAudio)?'×':'♪'}
 function unlock(){activated=true;audio()}
 function uiCue(){activated=true;audio();sound.play('ui')}
 function status(){
  $('route-index').textContent='Route '+String(index+1).padStart(2,'0')+' / 06';$('route-name').textContent=f.route.name;$('route-sub').textContent=f.route.sub;
  $('score').textContent=f.points.toLocaleString('en-US');$('combo').textContent=f.combo>1?f.combo+'-ring streak':started?'Ride the ribbon':'Ready to fly';
  $('pass-count').textContent=f.hits+' / '+f.route.goal+' hoops';$('passed-label').textContent=f.next+' / 15 rings';$('stage-score').textContent=f.hits>=f.route.goal?'Goal met • keep flying':'Reach '+f.route.goal+' of 15';
  dots.forEach((d,i)=>{const r=f.results[i];d.className='dot '+(r?(r.hit?(r.gold?'gold':'hit'):'miss'):i===f.next?'current':'');d.setAttribute('aria-label','Hoop '+(i+1)+': '+(r?(r.hit?'passed':'missed'):'ahead'))});
  $('start-note').hidden=started||over;
  $('start-head').textContent=index===0?'Follow the wind.':'Fly '+f.route.name+'.';
  $('start-hint').textContent=mobile?'Tap or drag to guide your kite through the hoops.':'Move your pointer or hold Up / Down to guide the kite.';
  $('launch-label').textContent=mobile?'Tap the sky to launch':'Click the sky to launch';
 }
 function syncPause(){
  const open=userPaused||hostPaused||adBusy;$('pause-layer').hidden=!open;
  $('pause-title').textContent=adBusy?'Between routes':hostPaused?'Flight suspended':'Taking a breather';
  $('pause-copy').textContent=adBusy?'The next route opens when the break ends.':hostPaused?'The platform paused your flight. You can continue when it returns.':'Your kite is safe. Resume when you are ready.';
  $('resume').hidden=hostPaused||adBusy;$('retry-pause').hidden=hostPaused||adBusy||over;
  prev=0;perf.last=0;pressed.clear();pointerId=null;visualDirty=true;audio();
 }
 function platformPause(v){const before=active();hostPaused=!!v;syncPause();if(before&&hostPaused)msg('level_paused');else if(!hostPaused&&active())msg('level_resumed')}
 if(sdk){
  const ev=sdk.EVENT_NAME;sdk.platform.on(ev.PAUSE_STATE_CHANGED,platformPause);
  sdk.platform.on(ev.AUDIO_STATE_CHANGED,v=>{hostAudio=v!==false;audio()});
  sdk.advertisement.on(ev.INTERSTITIAL_STATE_CHANGED,state=>{
   if(state==='opened'){adOpened=true;adBusy=true;clearTimeout(adTimer);syncPause()}
   else if(state==='closed'||state==='failed'){adOpened=false;adBusy=false;clearTimeout(adTimer);const resolve=adResolve;adResolve=null;syncPause();resolve?.()}
  })
 }
 document.addEventListener('visibilitychange',()=>{prev=0;perf.last=0;pressed.clear();pointerId=null;audio()});
 window.addEventListener('blur',()=>{pressed.clear();pointerId=null});
 document.addEventListener('contextmenu',e=>e.preventDefault());
 function ad(){
  if(!sdk?.advertisement?.isInterstitialSupported)return Promise.resolve();
  return new Promise(resolve=>{
   adResolve=resolve;adOpened=false;adBusy=true;syncPause();
   adTimer=setTimeout(()=>{if(!adOpened){adBusy=false;adResolve=null;syncPause();resolve()}},15000);
   try{sdk.advertisement.showInterstitial('route_completed')}catch(e){clearTimeout(adTimer);adBusy=false;adResolve=null;syncPause();resolve()}
  });
 }
 function begin(){
  if(started||over||blocked())return;
  started=true;prev=0;visualDirty=true;msg('level_started');
  send('progression_started',{step_id:'route',step_index:index+1,goal:f.route.goal});
  notify('Flight started. Pass '+f.route.goal+' of 15 hoops.');status();unlock();
 }
 function showResult(restored=false){
  over=true;audio();const m=restored?3:medals(f),passed=restored||m>0,final=progress.index===ROUTES.length;
  $('result-kicker').textContent=final?'Relay finished':'Route log';$('result-title').textContent=final?'Crown of the currents':passed?'Route cleared':'One more pass';
  $('result-copy').textContent=final?'All six routes are complete. Fly a fresh relay and try to improve your streaks.':passed?'Checkpoint saved. Your next wind route is open.':'Pass at least '+f.route.goal+' hoops to unlock the next route. Try the wide jade hoops when the wind gets tricky.';
  const total=progress.completed.reduce((n,r)=>n+(r?.score||0),0);
  $('result-hits').textContent=restored?'6 / 6':f.hits+' / 15';$('result-score').textContent=String(final?total:f.points);$('result-streak').textContent=restored?'—':String(f.bestCombo);
  $('medals').replaceChildren(...progress.completed.map((r,i)=>{const el=document.createElement('div');el.className='medal'+(r?' earned':'');el.textContent='Route '+(i+1);const span=document.createElement('span');span.textContent=r?String(r.medals)+' / 3':'—';el.append(span);return el}));
  $('result-next').textContent=final?'Fly a new relay':passed?'Next route':'Retry route';
  $('result-retry').hidden=!passed||final;$('result-layer').hidden=false;
  $('result-next').focus({preventScroll:true});notify($('result-title').textContent);
 }
 function finish(){
  const m=medals(f),won=m>0;
  if(won){progress=saveResult(progress,f);write();msg('level_completed');send('progression_completed',{step_id:'route',step_index:index+1,hoops:f.hits,medals:m});if(index===5)send('relay_completed',{routes:6})}
  else{msg('level_failed');send('progression_failed',{step_id:'route',step_index:index+1,reason:'missed_hoops',hoops:f.hits})}
  sound.play(won?'complete':'miss');showResult();
 }
 function resetRoute(i=index){
  if(started&&!f.done&&!over){msg('level_failed');send('progression_failed',{step_id:'route',step_index:index+1,reason:'restart',hoops:f.hits})}
  index=i;f=createFlight(index);started=false;over=false;userPaused=false;helpOpen=false;prev=0;pressed.clear();art.reset();visualDirty=true;$('result-layer').hidden=true;$('help-layer').hidden=true;$('feedback').hidden=true;status();syncPause();$('sky').focus({preventScroll:true});notify('Ready for '+f.route.name);
 }
 function resetRelay(){progress=cleanProgress(null);write();tutorialSent=false;resetRoute(0)}
 function point(e){
  if(blocked()||over)return;const rect=$('sky').getBoundingClientRect();
  f.target=art.normY(e.clientY-rect.top);
 }
 const sky=$('sky');sky.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;if(blocked()||over)return;
  e.preventDefault();pointerId=e.pointerId;try{sky.setPointerCapture(pointerId)}catch{}
  point(e);begin();sky.focus({preventScroll:true})
 });
 sky.addEventListener('pointermove',e=>{if(started&&(e.pointerType==='mouse'||e.pointerId===pointerId))point(e)});
 const release=e=>{if(e.pointerId===pointerId)pointerId=null};
 sky.addEventListener('pointerup',release);sky.addEventListener('pointercancel',release);sky.addEventListener('lostpointercapture',release);
 function key(e){
  if(e.target!==sky&&e.target.tagName==='BUTTON')return;
  if(!['ArrowUp','ArrowDown','w','s','W','S',' ','Enter'].includes(e.key)||blocked()||over)return;
  if(mobile&&e.target!==sky)return;
  e.preventDefault();begin();pressed.add(e.key.toLowerCase());
 }
 window.addEventListener('keydown',key);window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));
 $('pause').onclick=()=>{if(adBusy||hostPaused||over||transition)return;uiCue();if(active())msg('level_paused');userPaused=true;syncPause();$('resume').focus({preventScroll:true})};
 $('resume').onclick=()=>{userPaused=false;syncPause();uiCue();if(active())msg('level_resumed');sky.focus({preventScroll:true})};
 $('retry-pause').onclick=()=>resetRoute();
 $('help').onclick=()=>{if(adBusy||hostPaused||transition||over)return;helpOpen=true;prev=0;perf.last=0;pressed.clear();$('help-layer').hidden=false;uiCue();$('help-ok').focus({preventScroll:true})};
 function closeHelp(){helpOpen=false;prev=0;perf.last=0;$('help-layer').hidden=true;uiCue();sky.focus({preventScroll:true})}
 $('help-close').onclick=closeHelp;$('help-ok').onclick=closeHelp;
 $('sound').onclick=()=>{activated=true;muted=!muted;write();audio();if(!muted)sound.play('ui')};
 $('result-retry').onclick=()=>{if(!transition&&!hostPaused&&!adBusy)resetRoute()};
 $('result-next').onclick=async()=>{
  if(transition||hostPaused||adBusy)return;
  if(progress.index===ROUTES.length){resetRelay();return}
  if(!medals(f)){resetRoute();return}
  transition=true;$('result-next').disabled=true;$('result-retry').disabled=true;
  $('result-layer').hidden=true;await saveQueue;await ad();transition=false;$('result-next').disabled=false;$('result-retry').disabled=false;
  resetRoute(Math.min(index+1,ROUTES.length-1));
 };
 function feedback(result){
  if(result.hit){art.burst(f,result);sound.play(result.gold?'gold':'pass');
   $('feedback').textContent=result.gold?'Golden lane • 2× points':f.combo>2?f.combo+'-ring streak!':'Clean passage!';
   if(index===0&&!tutorialSent){tutorialSent=true;send('tutorial_completed',{lesson:'first_hoop'});}
  }else{sound.play('miss');$('feedback').textContent='Hoop missed • next one ahead'}
  $('feedback').hidden=false;feedbackUntil=f.t+1.2;notify($('feedback').textContent+' '+f.hits+' hoops passed.');
 }
 let lastHud=-1,windHudAt=-Infinity,adaptFrames=0,adaptSlow=0,adaptMs=0;
 function frame(now){
  const playing=active();perf.tick(now,playing);const raw=playing&&prev?now-prev:0;let dt=Math.min(raw/1000,.25);prev=playing?now:0;
  if(playing&&raw>0){adaptFrames++;adaptMs+=raw;if(raw>25)adaptSlow++;if(adaptMs>=2400){if(adaptFrames>=20&&adaptSlow/adaptFrames>.32){art.lowerResolution();}adaptFrames=adaptSlow=adaptMs=0;}}
  else if(!playing){adaptFrames=adaptSlow=adaptMs=0;}
  if(playing&&dt>0){
   const up=pressed.has('arrowup')||pressed.has('w'),down=pressed.has('arrowdown')||pressed.has('s');
   if(up||down)f.target=clamp(f.target+(Number(down)-Number(up))*.51*dt,.10,.9);
   let left=dt;while(left>0&&!f.done){const sub=Math.min(left,1/60);for(const event of step(f,sub))feedback(event);left-=sub}
   if(lastHud!==f.next){lastHud=f.next;status()}
   if(f.t>=feedbackUntil)$('feedback').hidden=true;
   if(f.done)finish();
  }
  if(visualDirty||playing){
   if(visualDirty||now-windHudAt>100){const wind=drift(f.route,f.t);$('wind-bar').style.setProperty('--wind',String(clamp(45+wind*450,0,90))+'%');
    const windLabel=Math.abs(wind)<.022?'Gentle':wind<0?'Rising':'Falling';if($('wind-text').textContent!==windLabel)$('wind-text').textContent=windLabel;windHudAt=now;}
   art.draw(f,dt,started,visualDirty);visualDirty=false;
  }
  requestAnimationFrame(frame);
 }
 status();syncPause();sdk?.setGameLoadingProgress(80);art.draw(f,0,false);
 if(over)showResult(true);
 await new Promise(resolve=>requestAnimationFrame(resolve));
 sdk?.setGameLoadingProgress(100);call(()=>sdk?.platform.sendMessage('game_ready'));
 requestAnimationFrame(frame);
}
