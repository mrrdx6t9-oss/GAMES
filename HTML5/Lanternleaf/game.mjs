import {COLORS,WAVES,createRun,beginWave,advance,setBloom,upgradeBloom,forecast,checkpoint,fromCheckpoint,nextWave,PLANT_COST,UPGRADE_COST} from './model.mjs';
import {GardenScene} from './scene.mjs';
const $=id=>document.getElementById(id), VERSION='1.0.0', KEYS=['lanternleaf_checkpoint','lanternleaf_best','lanternleaf_muted'];
const icons={
 pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>',
 sound:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4m12-1a6 6 0 010 8m3-11a10 10 0 010 14"/></svg>',
 mute:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4m5-4L20 20"/></svg>',
 help:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.7 2.7 0 115 1c-.8 1.1-2.4 1.2-2.4 3.1M12 16.7v.2"/></svg>',
 sun:'<svg class="symbol" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="6"/><path d="M14 2v4m0 16v4M2 14h4m16 0h4M5.5 5.5l3 3m11 11 3 3M5.5 22.5l3-3m11-11 3-3"/></svg>',
 leaf:'<svg class="symbol" viewBox="0 0 28 28" aria-hidden="true"><path d="M5 23Q2 7 24 4Q25 24 5 23M5 23L20 8M12 16l-1-6m6 1 5 1"/></svg>',
 moon:'<svg class="symbol" viewBox="0 0 28 28" aria-hidden="true"><path d="M20 4A11 11 0 1011 25a11 11 0 0014-10C15 22 7 10 20 4Z"/></svg>'
};
const template=`
<div id="app">
<header><div class="brand">
<svg viewBox="0 0 52 52" aria-hidden="true"><path d="M26 47C9 31 7 15 20 8c3-1 6 3 6 3s4-4 8-3c13 7 10 23-8 39Z" fill="#537d68" stroke="#d9d3a1" stroke-width="1.4"/><path d="M26 43V17M26 31L14 18m12 17 12-16" stroke="#d9d3a1" fill="none" stroke-width="1.5"/><circle cx="26" cy="11" r="5" fill="#ffe3a6"/></svg>
<div><h1>Lanternleaf</h1><small>Moth Garden</small></div></div>
<div class="actions"><button id="sound" title="Toggle sound" aria-label="Mute sound">${icons.sound}</button><button id="help" title="How to play" aria-label="How to play">${icons.help}</button><button id="pause" title="Pause" aria-label="Pause">${icons.pause}</button></div></header>
<main>
<section id="field" aria-label="Moonlit garden, three moth flight paths"><canvas id="scene" aria-hidden="true"></canvas><div id="slots" role="group" aria-label="Nine lantern bloom plots"></div></section>
<aside id="side" aria-label="Garden controls">
<section class="panel wave-panel">
<div class="wavehead"><span class="eyebrow">Night flight</span><strong id="wave-count">1 / 6</strong></div><h2 id="wave-title">First Flight</h2>
<div class="gauge" role="progressbar" aria-label="Flight progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="meter"></i></div>
<div id="progress-label"><span id="flight-progress">0 / 14 arrivals</span><span id="wave-clock">0s</span></div>
<div class="stats"><div class="stat"><strong id="nectar">7</strong><span>Nectar</span></div><div class="stat"><strong id="rescued">0</strong><span>Guided</span></div><div class="stat"><strong id="integrity">8</strong><span>Leaves</span></div></div>
</section>
<section class="panel bloom-panel"><span class="eyebrow">Lantern blooms</span>
<div id="colorbar">${COLORS.map((c,i)=>`<button class="color" id="color-${i}" style="--color:${c.hex}" aria-pressed="${i===1}" aria-label="Choose ${c.name} bloom">${icons[c.shape]}<span>${c.name}</span></button>`).join('')}</div>
<p class="helptext">Choose a glow, then tap a plot. Plant 3 nectar; retune free.</p>
<button id="upgrade" aria-label="Upgrade selected bloom">Harmonize <span>5 nectar</span></button>
</section>
<section class="panel grow"><div class="forecast-section"><span class="eyebrow">Next arrivals</span><div class="forecast" id="forecast"></div><div id="route-guide"><p><b>Plan a path.</b> A matching bloom guides a moth automatically when it flies past.</p><p>Five rescues in a row earn bonus nectar. Each completed flight restores one leaf and grants two nectar.</p></div></div>
<div class="status-section"><div id="status" role="status" aria-live="polite">Plant Mint in the center path. Match the moth's glow.</div><button id="begin">Begin flight</button><div id="scorerow"><span>Score <b id="score">0</b></span><span>Best <b id="best">0</b></span></div></div></section>
</aside></main></div>
<div id="result" class="overlay" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="result-title"><span id="result-kicker" class="eyebrow">Night flight</span><div class="glowline"></div><h2 id="result-title"></h2><p id="result-copy"></p><button id="next" class="primary"></button><button id="result-new" class="secondary">New garden</button></div></div>
<div id="helpLayer" class="overlay" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="help-title"><h2 id="help-title">Guide the moths</h2><p>Match each moth's glow to a bloom on its path. Amber has a sun, Mint a leaf, Lilac a moon.<br><br>Choose a color and tap a plot to plant a bloom (3 nectar) or retune it for free. Captured moths earn nectar and score. Harmonize a bloom (5 nectar) to recharge faster.<br><br>Each moth that drifts through costs a leaf. Guide all six flights, preserving at least one leaf. You can retry a flight from its checkpoint.</p><button id="close-help" class="primary">Back to garden</button></div></div>
<div id="pauseLayer" class="overlay" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="pause-title"><h2 id="pause-title">Garden at rest</h2><p id="pause-copy">Your lanterns will wait.</p><button id="resume" class="primary">Resume</button><button id="retry" class="secondary">Restart this flight</button><button id="new-garden" class="secondary">New garden</button></div></div>`;
function loadCSS(){return new Promise((res,rej)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='style.css';l.onload=res;l.onerror=rej;document.head.append(l)})}
function parse(raw){try{return typeof raw==='string'?JSON.parse(raw):raw}catch{return null}}
function safeCall(fn){try{const result=fn();if(result&&typeof result.catch==='function')result.catch(()=>{})}catch{}}
function q(sorted,f){return sorted[Math.max(0,Math.min(sorted.length-1,Math.floor((sorted.length-1)*f)))]||0}
function round(n){return Math.round(n*100)/100}
class PerfMeter{
 constructor(send){this.send=send;this.last=0;this.frames=[];this.active=0;this.start=0}
 frame(now,active){
  if(!active){this.last=0;return}
  if(!this.last){this.last=now;return}
  const dt=now-this.last;this.last=now;if(dt<=0)return;
  if(!this.start)this.start=now-dt;
  this.active+=dt;this.frames.push(dt);
  if(this.active>=30000){
   const a=[...this.frames].sort((a,b)=>a-b),total=this.active,avg=a.length*1000/total;
   this.send('performance_sample',{target_fps:60,window_ms:round(now-this.start),active_ms:round(total),frame_count:a.length,fps_avg:round(avg),fps_p10:round(1000/q(a,.9)),frame_time_p50_ms:round(q(a,.5)),frame_time_p95_ms:round(q(a,.95)),frame_time_p99_ms:round(q(a,.99)),frame_time_max_ms:round(a.at(-1)),frames_over_50ms:a.filter(x=>x>50).length,frames_over_100ms:a.filter(x=>x>100).length,frames_over_250ms:a.filter(x=>x>250).length,frames_over_500ms:a.filter(x=>x>500).length,frames_over_1000ms:a.filter(x=>x>1000).length,game_version:VERSION});
   this.frames=[];this.active=0;this.start=0;
  }
 }
}
export async function boot(sdk){
 // SDK has initialized before this module or any game asset is loaded.
 const language=sdk?.platform.language||'en';document.documentElement.lang=language==='en'?'en':'en';
 await loadCSS();sdk?.setGameLoadingProgress(23);
 let stored=[];try{stored=(await sdk?.storage.get(KEYS))||[]}catch{}
 let saved=parse(stored[0]),best=Math.max(0,Number(parse(stored[1]))||0),muted=parse(stored[2])===true;
 let s=fromCheckpoint(saved),waveStart=checkpoint(s),nextCheckpoint=null,
     chosen=1,selected=-1,focus=-1,userPaused=false,helpOpen=false,hostPaused=false,adBusy=false,
     enabled=sdk?sdk.platform.isAudioEnabled!==false:true,gesture=false,adResolve=null,adOpened=false,
     readySent=false,previousFrame=0,previousActive=false,lastHud=0,tutorial=false;
 document.body.innerHTML=template;document.addEventListener('contextmenu',e=>e.preventDefault());
 const send=(name,data)=>safeCall(()=>sdk?.analytics?.send(name,data));
 const message=(name,level=s.wave)=>safeCall(()=>sdk?.platform.sendMessage(name,{world:'garden',level:String(level+1)}));
 const meter=new PerfMeter(send);
 const slotList=Array.from({length:9},(_,i)=>{const b=document.createElement('button');b.id='slot-'+i;b.className='socket';b.addEventListener('focus',()=>{focus=i});b.addEventListener('blur',()=>{focus=-1});$('slots').appendChild(b);return b});
 const scene=new GardenScene($('scene'),slotList);
 const sounds={};
 for(const [id,file] of Object.entries({music:'night-garden',plant:'bloom',catch:'rescue',miss:'miss',win:'festival'})){
  const a=document.createElement('audio');a.src='assets/'+file+'.mp3';a.preload='auto';a.id='audio-'+id;a.hidden=true;a.volume=id==='music'?.32:.5;if(id==='music')a.loop=true;document.body.appendChild(a);sounds[id]=a;
 }
 function blocked(){return userPaused||hostPaused||helpOpen||adBusy||document.hidden}
 function canSound(){return gesture&&!muted&&enabled&&!blocked()}
 function audioState(){
  $('sound').innerHTML=muted||!enabled?icons.mute:icons.sound;$('sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
  if(canSound()){if(sounds.music.paused)safeCall(()=>sounds.music.play())}
  else for(const a of Object.values(sounds))a.pause();
 }
 function fx(name){if(!canSound())return;const a=sounds[name];if(!a)return;try{a.currentTime=0;safeCall(()=>a.play())}catch{}}
 const interact=()=>{gesture=true;audioState()};
 function persist(){safeCall(()=>sdk?.storage.set(KEYS,[JSON.stringify(saved),JSON.stringify(best),JSON.stringify(muted)]))}
 function say(t){$('status').textContent=t}
 function updatePause(){
  previousFrame=0;previousActive=false;meter.last=0;
  const show=userPaused||hostPaused||adBusy;
  $('pauseLayer').hidden=!show;
  $('pause-title').textContent=adBusy?'A flight break':hostPaused?'Garden paused':'Garden at rest';
  $('pause-copy').textContent=adBusy?'The next flight will be ready when the break ends.':hostPaused?'Waiting for the platform to resume.':'Your lanterns will wait.';
  $('resume').hidden=hostPaused||adBusy;$('retry').hidden=hostPaused||adBusy;$('new-garden').hidden=hostPaused||adBusy;
  audioState();
 }
 function setPaused(value,sendEvent=true){
  const was=userPaused;userPaused=value;
  if(sendEvent&&s.phase==='playing'&&was!==value)message(value?'level_paused':'level_resumed');
  updatePause();
 }
 if(sdk){
  sdk.platform.on(sdk.EVENT_NAME.AUDIO_STATE_CHANGED,v=>{enabled=!!v;audioState()});
  sdk.platform.on(sdk.EVENT_NAME.PAUSE_STATE_CHANGED,v=>{hostPaused=!!v;updatePause()});
  sdk.advertisement.on(sdk.EVENT_NAME.INTERSTITIAL_STATE_CHANGED,state=>{
    if(state==='opened'){adOpened=true;adBusy=true;updatePause()}
    if(state==='closed'||state==='failed'){adBusy=false;const release=adResolve;adResolve=null;updatePause();release?.()}
  });
  adBusy=sdk.advertisement.interstitialState==='opened';updatePause();
 }
 document.addEventListener('visibilitychange',()=>{previousFrame=0;previousActive=false;meter.last=0;audioState()});
 function interstitial(){
  if(!sdk?.advertisement.isInterstitialSupported)return Promise.resolve();
  adBusy=true;adOpened=false;updatePause();
  return new Promise(resolve=>{
   adResolve=resolve;
   try{sdk.advertisement.showInterstitial('garden_break')}catch{adResolve=null;adBusy=false;updatePause();resolve();return}
   // If there is no SDK state callback and no ad actually opened, recover the UI.
   setTimeout(()=>{if(adResolve&&!adOpened&&sdk.advertisement.interstitialState!=='opened'){const done=adResolve;adResolve=null;adBusy=false;updatePause();done()}},12000);
  })
 }
 function syncUI(){
  $('wave-title').textContent=WAVES[s.wave].name;$('wave-count').textContent=(s.wave+1)+' / 6';
  $('nectar').textContent=s.nectar;$('rescued').textContent=s.rescued;$('integrity').textContent=s.integrity;$('score').textContent=s.score;$('best').textContent=best;
  $('flight-progress').textContent=s.next+' / '+WAVES[s.wave].arrivals.length+' arrivals';$('wave-clock').textContent=Math.floor(s.elapsed)+'s';
  const value=Math.round((s.next-s.moths.length)/WAVES[s.wave].arrivals.length*100);$('meter').style.width=Math.max(0,value)+'%';$('meter').parentElement.setAttribute('aria-valuenow',String(Math.max(0,value)));
  $('begin').disabled=s.phase!=='ready';$('begin').textContent=s.phase==='ready'?'Begin flight':s.phase==='playing'?'Flight in progress':s.phase==='break'?'Flight complete':s.phase==='won'?'Garden restored':'Flight ended';
  const b=s.blooms[selected];$('upgrade').disabled=!b||b.level===2||s.nectar<UPGRADE_COST||!['playing','ready'].includes(s.phase);
  for(let i=0;i<9;i++){
   const bloom=s.blooms[i],lane=['West','Heart','East'][Math.floor(i/3)],row=i%3+1;
   slotList[i].setAttribute('aria-label',lane+' plot '+row+': '+(bloom?COLORS[bloom.color].name+' bloom, rank '+bloom.level:'empty'));
   slotList[i].setAttribute('aria-pressed',String(selected===i));
   slotList[i].disabled=!['ready','playing'].includes(s.phase);
  }
  $('forecast').innerHTML=forecast(s,3).map(a=>'<div class="flight" title="'+COLORS[a.color].name+' moth"><i style="--c:'+COLORS[a.color].hex+'"></i>'+['West','Heart','East'][a.lane]+' '+COLORS[a.color].name+'</div>').join('')||'<span class="helptext">All arrivals in flight</span>';
 }
 function selectColor(i){
  chosen=i;for(let j=0;j<3;j++)$('color-'+j).setAttribute('aria-pressed',String(i===j));
  say(COLORS[i].name+' selected. Tap a plot to plant or retune.');
 }
 function handleSlot(i){
  if(blocked()||!['playing','ready'].includes(s.phase))return;
  interact();selected=i;
  if(setBloom(s,i,chosen)){
   fx('plant');const b=s.blooms[i];say(COLORS[b.color].name+' bloom '+(b.level===2?'harmonized':'tuned')+'. Watch its flight path.');
   if(s.wave===0&&!tutorial){tutorial=true;send('tutorial_completed',{step_id:'first_bloom',step_index:1})}
  }else if(!s.blooms[i])say('Planting needs 3 nectar. Guide more moths.');
  else say(COLORS[s.blooms[i].color].name+' bloom selected.');
  syncUI();
 }
 for(let i=0;i<9;i++)slotList[i].onclick=()=>handleSlot(i);
 for(let i=0;i<3;i++)$('color-'+i).onclick=()=>{if(!blocked()){interact();selectColor(i)}};
 $('upgrade').onclick=()=>{if(!blocked()&&upgradeBloom(s,selected)){interact();fx('plant');say('Harmonized bloom recharges faster.');syncUI()}};
 $('sound').onclick=()=>{muted=!muted;interact();persist();audioState()};
 $('help').onclick=()=>{if(adBusy||hostPaused)return;interact();helpOpen=true;$('helpLayer').hidden=false;if(s.phase==='playing')message('level_paused');updatePause();$('close-help').focus()};
 $('close-help').onclick=()=>{helpOpen=false;$('helpLayer').hidden=true;if(s.phase==='playing')message('level_resumed');updatePause();$('help').focus()};
 $('pause').onclick=()=>{if(adBusy||hostPaused)return;interact();setPaused(true);$('resume').focus()};
 $('resume').onclick=()=>{interact();setPaused(false);$('pause').focus()};
 function install(newState){s=newState;waveStart=checkpoint(s);selected=-1;nextCheckpoint=null;previousFrame=0;previousActive=false;scene.particles=[];$('result').hidden=true;setPaused(false,false);syncUI();say(s.wave===0?'Plant Mint in the Heart path. Match the moth glow.':'Tune your garden for the next flight.');}
 function abandon(){if(s.phase==='playing')send('progression_failed',{step_id:'flight',step_index:s.wave+1,reason:'restart',rescued:s.waveRescued,missed:s.waveMissed})}
 $('retry').onclick=()=>{interact();abandon();install(fromCheckpoint(waveStart))};
 function newGarden(){abandon();saved=null;persist();install(createRun())}
 $('new-garden').onclick=()=>{interact();newGarden()};
 $('result-new').onclick=()=>{if(!blocked()){interact();newGarden()}};
 $('begin').onclick=()=>{
  if(blocked())return;interact();if(!beginWave(s))return;
  message('level_started');send('progression_started',{step_id:'flight',step_index:s.wave+1,blooms:s.blooms.filter(Boolean).length});say('Guide the incoming moths by matching their glow.');syncUI();
 };
 function result(){
  const win=s.phase==='won'||s.phase==='break',final=s.phase==='won',failed=s.phase==='failed';
  if(win){
   message('level_completed');send('progression_completed',{step_id:'flight',step_index:s.wave+1,rescued:s.waveRescued,missed:s.waveMissed,active_seconds:round(s.elapsed),blooms:s.blooms.filter(Boolean).length});
   if(final){saved=null;message('player_got_achievement');send('garden_restored',{step_id:'festival',step_index:6})}
   else {const copy=fromCheckpoint(checkpoint(s));copy.phase='break';nextWave(copy);nextCheckpoint=checkpoint(copy);saved=nextCheckpoint}
  }else if(failed){message('level_failed');send('progression_failed',{step_id:'flight',step_index:s.wave+1,reason:'leaves_depleted',rescued:s.waveRescued,missed:s.waveMissed,active_seconds:round(s.elapsed)})}
  best=Math.max(best,s.score);persist();
  $('result-kicker').textContent=final?'Moon festival':failed?'A flight has ended':'Flight '+(s.wave+1)+' complete';
  $('result-title').textContent=final?'A garden of light':failed?'Leaves exhausted':'Lanterns aglow';
  $('result-copy').textContent=final?'All six flights guided. '+s.rescued+' moths found light. Score '+s.score.toLocaleString()+'.':failed?'You guided '+s.waveRescued+' moths this flight. Retry from your checkpoint and tune blooms for upcoming colors.':s.waveRescued+' moths guided · '+s.waveMissed+' drifted onward. Next flight restores one leaf and grants two nectar.';
  $('next').textContent=final?'Play again':failed?'Retry flight':'Next flight';
  $('next').disabled=false;$('result').hidden=false;$('next').focus();fx(win?'win':'miss');syncUI();
  $('next').onclick=async()=>{
   if(blocked())return;interact();$('next').disabled=true;
   await interstitial();if(final){newGarden();return}
   install(fromCheckpoint(failed?waveStart:nextCheckpoint));
  }
 }
 document.addEventListener('keydown',e=>{
  if(e.key==='p'&&!e.repeat&&!adBusy&&!hostPaused&&!helpOpen){e.preventDefault();setPaused(!userPaused)}
  if(!blocked()&&['1','2','3'].includes(e.key)&&!e.repeat){selectColor(Number(e.key)-1)}
 });
 await Promise.race([Promise.all([document.fonts.load('700 24px Garden'),document.fonts.load('14px Manrope'),...Object.values(sounds).map(a=>new Promise(resolve=>{if(a.readyState>=2){resolve();return}a.addEventListener('loadeddata',resolve,{once:true});a.addEventListener('error',resolve,{once:true})}))]),new Promise(r=>setTimeout(r,2600))]);
 sdk?.setGameLoadingProgress(82);syncUI();updatePause();scene.draw(s,selected,focus,0);
 function frame(now){
  const active=s.phase==='playing'&&!blocked();meter.frame(now,active);
  const dt=previousFrame&&active&&previousActive?Math.max(0,Math.min(.25,(now-previousFrame)/1000)):0;previousFrame=now;previousActive=active;
  if(active&&dt>0){
   advance(s,dt);
   for(const e of s.events.splice(0)){
    scene.event(e);
    if(e.type==='catch'){fx('catch');if(e.combo%5===0)say(e.combo+' moth streak! Bonus nectar.');else if(s.rescued===1)say('First moth guided! Plant matching blooms on each path.')}
    if(e.type==='miss'){fx('miss');say('A moth drifted onward. Match its color before the exit.')}
    if(e.type==='complete'||e.type==='failed')result();
   }
  }
  if(!document.hidden){scene.draw(s,selected,focus,blocked()?0:.0167);if(now-lastHud>180){syncUI();lastHud=now}}
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 sdk?.setGameLoadingProgress(100);
 if(!readySent){readySent=true;safeCall(()=>sdk?.platform.sendMessage('game_ready'))}
}
