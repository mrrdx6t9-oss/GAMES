import {LEVELS,makeLevel,analyze,rotate,hint} from './puzzle.mjs';
const $=id=>document.getElementById(id);
const KEY='tideglass_v1';
const PORTS=['north','east','south','west'],P=[[64,0],[128,64],[64,128],[0,64]];
const palette=['#425c61','#ffc780','#85fff1','#f9a2be'];
const template=`
<div id="app">
 <header>
  <div class="brand"><div class="brandmark" aria-hidden="true"><span></span></div><div><h1>Tideglass</h1><small>Beacon Works</small></div></div>
  <div class="headerbuttons"><button id="sound" aria-label="Mute sound">Sound on</button><button id="map">Atlas</button><button id="pause">Pause</button></div>
 </header>
 <main>
  <section class="info" aria-label="Level progress"><p class="chapter" id="chapter"></p><h2 id="title"></h2>
    <p class="objective" id="objective"></p><div class="gauge" role="progressbar" aria-label="Lanterns lit" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="meter"></i></div>
    <div class="stats"><div class="stat"><strong id="lit">0/0</strong><span>Lanterns</span></div><div class="stat"><strong id="moves">0</strong><span>Turns</span></div><div class="stat"><strong id="leaks">0</strong><span>Leaks</span></div></div>
    <div class="legend"><span><i class="dot"></i>Amber</span><span id="blueLegend"><i class="dot blue"></i>Azure</span><span><i class="dot dim"></i>Unlit</span></div>
  </section>
  <section class="boardarea" aria-label="Beacon puzzle"><div class="boardframe"><div id="board" role="group" aria-label="Rotate the conduit tiles"></div></div><div id="status" role="status" aria-live="polite"></div></section>
 </main>
 <footer><button id="undo">Undo</button><button id="reset">Restart</button><button id="hint">Hint</button><button id="help">How to play</button></footer>
</div>
<div class="overlay" id="modal" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><button class="close" id="close" aria-label="Close">×</button><h2 id="modalTitle"></h2><div id="modalBody"></div></div></div>
<div class="overlay" id="pauseLayer" hidden><div class="dialog" role="dialog" aria-modal="true" aria-label="Paused"><h2>Taking a breath</h2><p id="pauseMessage">Paused. Your tides are safe.</p><button class="primary" id="resume">Resume</button></div></div>`;
function round(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function circle(ctx,x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}}
function renderTile(canvas,mask,t,color){
 let r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),size=Math.max(96,Math.round(Math.max(r.width,r.height)*d));
 if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size}
 const c=canvas.getContext('2d');c.setTransform(size/128,0,0,size/128,0,0);c.clearRect(0,0,128,128);
 let g=c.createLinearGradient(0,0,128,128);g.addColorStop(0,'#527071');g.addColorStop(.42,'#253f43');g.addColorStop(1,'#14292e');
 round(c,1,1,126,126,10);c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle=t.fixed?'#a18f65':'#526b67';c.stroke();
 round(c,5,5,118,118,8);c.strokeStyle='#142529';c.lineWidth=2;c.stroke();
 // Etched corners, brass screw heads and shallow copper engraving.
 for(const [x,y] of [[12,12],[116,12],[12,116],[116,116]]){
  circle(c,x,y,3.6,'#12282b','#7b907a');c.beginPath();c.moveTo(x-1.7,y+1.7);c.lineTo(x+1.7,y-1.7);c.strokeStyle='#c4ab75';c.lineWidth=1;c.stroke();
 }
 for(const [x,y,dx,dy] of [[20,20,1,1],[108,20,-1,1],[20,108,1,-1],[108,108,-1,-1]]){
  c.beginPath();c.moveTo(x+dx*10,y);c.lineTo(x,y);c.lineTo(x,y+dy*10);c.strokeStyle='#a1b6a22e';c.lineWidth=1.2;c.stroke();
 }
 const hot=palette[color],active=!!color;
 // Actual conduit topology. Thick casing, inlaid glass and a visible inner current.
 const edges=[];for(let d=0;d<4;d++)if(mask&(1<<d))edges.push(d);
 function pipe(stroke,width,glow=0){
  c.beginPath();
  if(edges.length===2 && (edges[0]+2)%4!==edges[1]){
   c.moveTo(...P[edges[0]]);c.quadraticCurveTo(64,64,...P[edges[1]]);
  }else for(const d of edges){c.moveTo(...P[d]);c.lineTo(64,64)}
  c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.shadowColor=glow?stroke:'transparent';c.shadowBlur=glow;c.stroke();c.shadowBlur=0;
 }
 pipe('#0b1d22',25);pipe('#a28a5a',18);pipe('#3d5553',13);
 pipe(active?hot:'#536e70',8,active?12:0);
 pipe(active?'#fff6d4':'#8ba3a0',2);
 // Port ferrules clearly indicate directions even when the current is off.
 for(const d of edges){
  const [x,y]=P[d],vertical=d%2===0;
  c.fillStyle='#b4a276';c.fillRect(vertical?x-12:x-3,vertical?y-3:y-12,vertical?24:6,vertical?6:24);
  c.fillStyle=active?hot:'#566e6c';c.fillRect(vertical?x-6:x-4,vertical?y-4:y-6,vertical?12:8,vertical?8:12);
 }
 if(t.source||t.target||edges.length>2){
  let center=t.source?palette[t.source]:t.target?palette[t.target]:hot;
  circle(c,64,64,t.source?27:23,'#0d2327','#d6b77d',3);
  circle(c,64,64,t.source?20:17,'#20363c','#646f61',2);
  if(t.source||t.target){
   const lit=t.source||color===t.target;
   if(lit){c.shadowColor=center;c.shadowBlur=19}
   c.save();c.translate(64,64);c.rotate(Math.PI/4);
   round(c,-12,-12,24,24,4);g=c.createLinearGradient(-12,-12,12,12);g.addColorStop(0,lit?'#fffce0':'#425d60');g.addColorStop(1,lit?center:'#1d3235');c.fillStyle=g;c.fill();c.strokeStyle=center;c.lineWidth=2;c.stroke();c.restore();c.shadowBlur=0;
   if(t.source){circle(c,64,64,4,'#fffbe1',null)}
  }else circle(c,64,64,9,active?hot:'#4a6261','#b19c72',2);
 } else if(edges.length===2 && (edges[0]+2)%4===edges[1])circle(c,64,64,5,active?hot:'#69817d','#b1a477',1);
 if(t.fixed){round(c,95,94,22,22,4);c.fillStyle='#26383a';c.fill();c.strokeStyle='#a99a72';c.lineWidth=1;c.stroke();c.strokeStyle='#c4b58b';c.lineWidth=2;c.beginPath();c.arc(106,101,4,Math.PI,0);c.stroke();c.fillStyle='#c4b58b';c.fillRect(101,102,10,7)}
}
function loadStyle(){return new Promise((resolve,reject)=>{let link=document.createElement('link');link.rel='stylesheet';link.href='style.css';link.onload=resolve;link.onerror=reject;document.head.append(link)})}
function safe(p){return Promise.resolve(p).catch(()=>{})}
function delay(ms){return new Promise(r=>setTimeout(r,ms))}
function normalize(raw){
 try{raw=typeof raw==='string'?JSON.parse(raw):raw}catch{raw=null}
 return {unlocked:Math.max(0,Math.min(LEVELS.length-1,Number.isInteger(raw?.unlocked)?raw.unlocked:0)),
 medals:Array.from({length:LEVELS.length},(_,i)=>Math.max(0,Math.min(3,Number.isInteger(raw?.medals?.[i])?raw.medals[i]:0))),
 muted:!!raw?.muted};
}
export async function start(sdk){
 const progress=n=>{try{sdk?.setGameLoadingProgress(n)}catch{}};
 let hostAudio=sdk?.platform.isAudioEnabled!==false,hostPaused=false,adBusy=sdk?.advertisement.interstitialState==='opened',manualPaused=false,hidden=document.hidden;
 let language=sdk?.platform.language||'en';document.documentElement.lang=({en:'en'})[language]||'en';
 let soundStarted=false,save=normalize(null),level,state,result,moves,hints,history,finished=false,modalKind='',adResolve=null,writeQueue=Promise.resolve(),lastFocus=null;
 const music=new Audio('assets/music.mp3');music.loop=true;music.volume=.32;music.preload='auto';
 const turn=new Audio('assets/turn.mp3');turn.volume=.52;turn.preload='auto';
 const restored=new Audio('assets/restored.mp3');restored.volume=.62;restored.preload='auto';
 const audio=[music,turn,restored];
 const canAudio=()=>soundStarted&&!save.muted&&hostAudio&&!hostPaused&&!adBusy&&!hidden&&!manualPaused;
 function syncAudio(){if(canAudio())safe(music.play());else audio.forEach(a=>a.pause())}
 function sfx(a){if(!canAudio())return;a.currentTime=0;safe(a.play())}
 function blocked(){return hostPaused||adBusy||hidden||manualPaused}
 function call(name,data){try{safe(sdk?.platform.sendMessage(name,data))}catch{}}
 function saveProgress(){if(!sdk)return Promise.resolve();const snapshot=JSON.stringify(save);writeQueue=writeQueue.then(()=>sdk.storage.set([KEY],[snapshot])).catch(()=>{});return writeQueue}
 function settleAd(){if(adResolve){const fn=adResolve;adResolve=null;fn()} }
 function refreshPause(){
  if(!$('pauseLayer'))return;
  $('pauseLayer').hidden=!(manualPaused||hostPaused||adBusy);
  $('pauseMessage').textContent=adBusy?'Waiting for the next tide…':hostPaused?'Game paused by the platform.':'Paused. Your tides are safe.';
  $('resume').hidden=hostPaused||adBusy;
  syncAudio();
 }
 try{
  sdk?.platform.on(sdk.EVENT_NAME.AUDIO_STATE_CHANGED,v=>{hostAudio=!!v;if($('sound'))updateSound();else syncAudio()});
  sdk?.platform.on(sdk.EVENT_NAME.PAUSE_STATE_CHANGED,v=>{hostPaused=!!v;refreshPause()});
  sdk?.advertisement.on(sdk.EVENT_NAME.INTERSTITIAL_STATE_CHANGED,v=>{
   adBusy=v==='loading'||v==='opened';
   if(!adBusy)settleAd();refreshPause();
  });
 }catch{}
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;refreshPause()});
 window.addEventListener('pagehide',()=>{hidden=true;syncAudio()});
 window.addEventListener('pageshow',()=>{hidden=document.hidden;syncAudio()});
 if(sdk){try{const [raw]=await sdk.storage.get([KEY]);save=normalize(raw)}catch{}}
 progress(28);
 await loadStyle();
 document.body.innerHTML=template;progress(48);
 await Promise.all([document.fonts.ready,new Promise(r=>{const img=new Image();img.onload=img.onerror=r;img.src='assets/observatory.webp'}),Promise.race([Promise.all(audio.map(a=>new Promise(r=>{a.addEventListener('canplaythrough',r,{once:true});a.addEventListener('error',r,{once:true});a.load()}))),delay(2500)])]);
 progress(80);
 function updateSound(){let on=!save.muted&&hostAudio;$('sound').textContent=on?'Sound on':'Sound off';$('sound').setAttribute('aria-label',save.muted?'Unmute sound':'Mute sound');$('sound').setAttribute('aria-pressed',String(save.muted));syncAudio()}
 function updateStatus(text){$('status').textContent=text}
 function render(message){
  result=analyze(level,state);
  $('chapter').textContent='Beacon '+String(level.index+1).padStart(2,'0')+' / '+LEVELS.length;
  $('title').textContent=level.name;
  $('objective').textContent=level.dual?'Keep amber and azure currents separate. Light every lantern and seal all leaks.':'Rotate tiles to connect the amber current. Light all lanterns and seal every leak.';
  $('lit').textContent=result.lit+'/'+result.total;$('moves').textContent=moves;$('leaks').textContent=result.leaks;
  const pct=100*result.lit/Math.max(1,result.total);$('meter').style.width=pct+'%';$('meter').parentElement.setAttribute('aria-valuenow',Math.round(pct));
  $('blueLegend').hidden=!level.dual;
  $('undo').disabled=!history.length||finished;$('reset').disabled=finished;$('hint').disabled=finished;
  for(let k=0;k<state.length;k++){
   const b=$('board').children[k],t=level.tiles[k],color=result.colors[k];
   b.setAttribute('aria-label',`Tile ${Math.floor(k/level.n)+1},${k%level.n+1}: ${t.source?'fixed source':t.target?(t.target===1?'amber lantern':'azure lantern'):t.fixed?'fixed conduit':'conduit'}, ports ${PORTS.filter((p,d)=>state[k]&(1<<d)).join(', ')}, ${color===3?'mixed currents':color===1?'amber powered':color===2?'azure powered':'unlit'}`);
   b.disabled=t.fixed||finished;
   renderTile(b.firstChild,state[k],t,color);
  }
  updateStatus(message??(result.mixed?'Currents mixed. Separate the amber and azure routes.':result.won?'Beacon restored!':level.index===0&&moves===0?'Tap a brass tile to turn it clockwise. Locked sources do not turn.':result.lit===result.total?'All lanterns lit. Seal the remaining leaks.':'Connect each lit conduit to its neighbour.'));
 }
 function clearHint(){for(const el of document.querySelectorAll('.hinted'))el.classList.remove('hinted')}
 function openModal(kind,title,content){
  modalKind=kind;lastFocus=document.activeElement;
  $('modalTitle').textContent=title;$('modalBody').innerHTML=content;$('modal').hidden=false;$('close').hidden=kind==='win';$('modal').querySelector('button:not([hidden])')?.focus();
 }
 function closeModal(){if(modalKind==='win')return;$('modal').hidden=true;modalKind='';lastFocus?.focus?.()}
 function medalCount(){return hints===0&&moves<=level.par+3?3:!hints&&moves<=level.par+Math.ceil(level.par/2)+6?2:1}
 async function win(){
  if(finished)return;finished=true;const earned=medalCount();
  save.medals[level.index]=Math.max(save.medals[level.index],earned);
  save.unlocked=Math.max(save.unlocked,Math.min(LEVELS.length-1,level.index+1));saveProgress();
  call('level_completed',{world:'tideglass',level:String(level.index+1)});
  render('Every lantern shines.');sfx(restored);
  openModal('win',level.index===LEVELS.length-1?'The coast is alight':'Beacon restored',`<div class="medals" aria-label="${earned} of three medals">${Array.from({length:3},(_,i)=>'<b class="'+(i<earned?'earned':'')+'"></b>').join('')}</div><p>${moves} turns · ${result.total} lanterns lit · ${hints} hints<br>${level.index===LEVELS.length-1?'Every beacon is restored. Revisit the atlas to improve your medals.':'The next beacon is open. Follow the coast.'}</p><button id="next" class="primary">${level.index===LEVELS.length-1?'Return to atlas':'Next beacon'}</button>`);
  $('next').onclick=async()=>{if(blocked())return;$('next').disabled=true;await interstitial();$('modal').hidden=true;modalKind='';if(level.index===LEVELS.length-1)showAtlas();else loadLevel(level.index+1);};
 }
 function interstitial(){
  if(!sdk?.advertisement.isInterstitialSupported)return Promise.resolve();
  return new Promise(resolve=>{
   adBusy=true;adResolve=resolve;refreshPause();
   try{
    const attempt=sdk.advertisement.showInterstitial('beacon_restored');
    Promise.resolve(attempt).catch(()=>{adBusy=false;settleAd();refreshPause()});
    // Only recover if the SDK never reports an open ad. Never dismiss an active ad.
    setTimeout(()=>{if(adResolve&&sdk.advertisement.interstitialState!=='opened'&&!hostPaused){adBusy=false;settleAd();refreshPause()}},15000);
   }catch{adBusy=false;settleAd();refreshPause()}
  });
 }
 function twist(k){
  if(blocked()||finished||!$('modal').hidden||level.tiles[k].fixed)return;
  clearHint();history.push({k,mask:state[k]});state[k]=rotate(state[k]);moves++;render();sfx(turn);
  const tile=$('board').children[k];tile.classList.remove('recent');void tile.offsetWidth;tile.classList.add('recent');
  if(result.won)win();
 }
 function loadLevel(i){
  level=makeLevel(i);state=level.start.slice();moves=0;hints=0;history=[];finished=false;
  $('board').style.setProperty('--n',level.n);$('board').replaceChildren();
  for(let k=0;k<state.length;k++){
   const b=document.createElement('button');b.className='tile';b.type='button';b.dataset.index=k;
   const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');b.append(c);b.onclick=()=>twist(k);
   b.addEventListener('keydown',e=>{let target=k;const n=level.n;if(e.key==='ArrowLeft')target--;else if(e.key==='ArrowRight')target++;else if(e.key==='ArrowUp')target-=n;else if(e.key==='ArrowDown')target+=n;else return;e.preventDefault();const dest=$('board').children[target];if(dest&&!dest.disabled)dest.focus()});
   $('board').append(b);
  }
  render();call('level_started',{world:'tideglass',level:String(i+1)});
 }
 function showAtlas(){
  const medalTotal=save.medals.reduce((a,b)=>a+b,0);
  openModal('atlas','Coast atlas',`<p>${save.medals.filter(Boolean).length} of 18 beacons restored · ${medalTotal}/54 medals</p><div class="levels">${LEVELS.map((l,i)=>`<button data-level="${i}" ${i>save.unlocked?'disabled':''} class="${level?.index===i?'current':''}">${String(i+1).padStart(2,'0')}<small>${i>save.unlocked?'Locked':save.medals[i]?save.medals[i]+'/3':'Open'}</small></button>`).join('')}</div>`);
  for(const b of $('modalBody').querySelectorAll('[data-level]'))b.onclick=()=>{if(blocked())return;closeModal();loadLevel(Number(b.dataset.level))};
 }
 document.body.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('pointerdown',()=>{if(!soundStarted){soundStarted=true;syncAudio()}},{capture:true,once:true});
 document.addEventListener('keydown',()=>{if(!soundStarted){soundStarted=true;syncAudio()}},{capture:true,once:true});
 $('sound').onclick=()=>{if(blocked())return;save.muted=!save.muted;updateSound();saveProgress()};
 $('map').onclick=()=>{if(!blocked())showAtlas()};
 $('pause').onclick=()=>{if(blocked())return;manualPaused=true;call('level_paused');refreshPause()};
 $('resume').onclick=()=>{if(!manualPaused||hostPaused||adBusy)return;manualPaused=false;call('level_resumed');refreshPause()};
 $('undo').onclick=()=>{if(blocked()||finished||!history.length)return;clearHint();const h=history.pop();state[h.k]=h.mask;moves=Math.max(0,moves-1);render('Last turn undone.');sfx(turn)};
 $('reset').onclick=()=>{if(blocked()||finished)return;state=level.start.slice();history=[];moves=0;hints=0;clearHint();render('Beacon restarted.');sfx(turn)};
 $('hint').onclick=()=>{if(blocked()||finished)return;clearHint();const k=hint(level,state);if(k<0)return;hints++;$('board').children[k].classList.add('hinted');updateStatus('Turn the glowing tile toward its matching neighbours.');sfx(turn)};
 $('help').onclick=()=>{if(blocked()||finished)return;openModal('help','Follow the light','<p>Turn any unlocked tile clockwise. Match the glass channels across tile edges. Each lantern must receive its own current, and every port must connect.</p><p>Two colours appear later: amber and azure never mix. The small lock marks a fixed tile. Use Undo or Hint if you get stuck.</p><button class="primary" id="helpDone">Back to beacon</button>');$('helpDone').onclick=closeModal};
 $('close').onclick=closeModal;
 // Keep modal focus inside its controls for keyboard users.
 document.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const layer=!$('pauseLayer').hidden?$('pauseLayer'):!$('modal').hidden?$('modal'):null;if(!layer)return;const nodes=[...layer.querySelectorAll('button:not(:disabled):not([hidden])')];if(!nodes.length)return;let pos=nodes.indexOf(document.activeElement);if(pos===-1||(e.shiftKey&&pos===0)||(!e.shiftKey&&pos===nodes.length-1)){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus()}});
 let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>render(),90)});
 loadLevel(save.unlocked);updateSound();refreshPause();
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 progress(100);call('game_ready');
}
