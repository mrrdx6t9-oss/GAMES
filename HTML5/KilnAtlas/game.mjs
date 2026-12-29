import {VERSION,ORDERS,tileType,orientation,matchCount,newPuzzle,press,undo,nextTrace,cleanProgress,recordCompletion,validPress} from './model.mjs';
import {WorkshopAudio} from './audio.mjs';
import {ProgressTelemetry} from './telemetry.mjs';
const $=id=>document.getElementById(id);
const KEYS=['kiln_atlas_progress','kiln_atlas_mute'];
const motifs=['Sun','Tide','Leaf','Moon','Heron','River'];
const VIEW=`
<div id="app">
 <header class="masthead">
  <div class="brand"><div class="maker-mark"><i></i><i></i><i></i><i></i></div><div><h1>Kiln Atlas</h1><div class="subtitle">Mosaic Press</div></div></div>
  <div class="header-right"><button id="sound" class="icon-button" title="Sound" aria-label="Mute sound" aria-pressed="false"><span class="sound-glyph" aria-hidden="true"></span></button><button id="help" class="icon-button help-icon" title="How to play" aria-label="How to play">?</button><button id="pause" class="icon-button" title="Pause" aria-label="Pause"><span class="pause-glyph" aria-hidden="true"></span></button></div>
 </header>
 <main class="workspace">
  <section class="worktop">
   <div class="orderhead"><div><span class="micro" id="order-index">COMMISSION 01 / 06</span><h2 id="order-name">Amber Margins</h2></div><div class="counter"><span>MATCHED</span><strong id="matched">0 / 9</strong></div></div>
   <div class="bench">
    <div class="kiln-frame">
     <div class="corner top-left"></div><div class="corner top-right"></div><div class="corner bottom-left"></div><div class="corner bottom-right"></div>
     <div id="board" class="board" aria-label="Working mosaic"><div id="tiles" class="tiles"></div><div id="selection"></div><div id="pins"></div></div>
    </div>
   </div>
   <div class="workcaption"><span id="instruction">Select a rivet between four tiles, then turn the press.</span></div>
  </section>
  <aside class="inspection">
   <button id="goal-open" class="goalcard" title="Inspect the full blueprint" aria-label="Inspect full blueprint"><div class="goalhead"><div class="micro">BLUEPRINT</div><span class="seal-icon" aria-hidden="true"></span></div><div id="goal" class="goal-board tiles"></div><div id="goal-note">Inspect the full blueprint.</div></button>
   <div class="details"><div class="micro">WORKSHOP LOG</div><div class="statline"><span>Turns</span><strong id="moves">0</strong></div><div class="statline"><span>Guide steps</span><strong id="hints">0</strong></div><div id="feedback" role="status">Turn a section to begin.</div><div class="milestones" id="milestones" aria-label="Commission progress"></div></div>
  </aside>
 </main>
 <footer class="controls">
  <button class="control turn" id="turn-left" title="Counterclockwise (Q)" aria-label="Turn selected press counterclockwise"><span class="turn-glyph left" aria-hidden="true"></span><span>Turn left</span></button>
  <button class="control turn mainturn" id="turn-right" title="Clockwise (E)" aria-label="Turn selected press clockwise"><span class="turn-glyph" aria-hidden="true"></span><span>Turn right</span></button>
  <button class="control secondary" id="undo" title="Undo (U)"><span class="undo-glyph" aria-hidden="true"></span><span>Undo</span></button>
  <button class="control secondary" id="trace" title="Trace a reversible step"><span class="trace-glyph" aria-hidden="true"></span><span>Trace</span></button>
 </footer>
 <div class="overlay" id="pause-layer" hidden><section class="panel" role="dialog" aria-modal="true" aria-labelledby="pause-title"><span class="micro">WORKSHOP PAUSED</span><h2 id="pause-title">Let the glaze settle</h2><p id="pause-copy">Your current mosaic stays in place. Continue when you are ready.</p><div class="panelbuttons"><button id="resume" class="primary">Resume</button><button id="retry" class="outline">Restart commission</button></div></section></div>
 <div class="overlay" id="help-layer" hidden><section class="panel" role="dialog" aria-modal="true" aria-labelledby="help-title"><span class="micro">PRESS NOTES</span><h2 id="help-title">Restore the blueprint</h2><div class="tutorial-layout"><div class="tutorial-press"><b></b><b></b><b></b><b></b><i></i></div><p>Each brass rivet selects four neighboring ceramic tiles. The turn buttons spin all four tiles and their directional motifs by a quarter turn.</p></div><p>Tap or click the blueprint to inspect it at full size. Match every tile's color, motif and direction. The green corner marks show correct tiles. Trace shows one valid reversible step; it may rewind earlier moves. Undo or restart freely.</p><p id="key-help"></p><p>Every completed commission is saved. There is no timer, move cap or required ad reward.</p><button id="help-close" class="primary">Back to the press</button></section></div>
 <div class="overlay" id="blueprint-layer" hidden><section class="panel blueprint-panel" role="dialog" aria-modal="true" aria-labelledby="blueprint-title"><div class="micro">FULL BLUEPRINT</div><h2 id="blueprint-title">Study the glaze</h2><div id="blueprint-large" class="tiles full-blueprint"></div><p>Match every relief and its direction. The small triangle shows which way the tile faces.</p><button id="blueprint-close" class="primary">Return to press</button></section></div>
 <div class="overlay" id="result-layer" hidden><section class="panel result" role="dialog" aria-modal="true" aria-labelledby="result-title"><span class="micro" id="result-kicker">COMMISSION COMPLETE</span><div id="result-mosaic" class="tiles mini-mosaic"></div><h2 id="result-title">Fired to perfection</h2><p id="result-copy">Your mosaic has been restored.</p><div class="resultstats"><div><span>Turn count</span><strong id="result-turns">0</strong></div><div><span>Guide steps</span><strong id="result-hints">0</strong></div><div><span>Best turns</span><strong id="result-best">0</strong></div></div><div class="panelbuttons"><button id="next" class="primary">Next commission</button><button id="replay" class="outline">Replay commission</button></div></section></div>
 <div id="sr" class="sr-only" aria-live="polite"></div>
</div>`;
function tile(v,mini=false,match=false){
 const t=document.createElement('div');const type=tileType(v),rot=orientation(v);
 t.className='tile glaze-'+type+(match?' matched':'');t.dataset.value=v;
 t.setAttribute('role','img');t.setAttribute('aria-label',motifs[type]+' relief facing '+['up','right','down','left'][rot]+(match?' — matched':''));
 const rim=document.createElement('span');rim.className='tile-rim';
 const relief=document.createElement('span');relief.className='relief relief-'+type;relief.style.setProperty('--turn',rot*90+'deg');
 relief.innerHTML='<i class="relief-center"></i><i class="direction"></i><i class="etch a"></i><i class="etch b"></i>';
 t.append(rim,relief);
 if(!mini){const mark=document.createElement('span');mark.className='match-mark';mark.setAttribute('aria-hidden','true');t.append(mark)}
 return t
}
function paintTiles(target,board,n,reference){target.style.setProperty('--n',n);target.replaceChildren(...board.map((v,i)=>tile(v,!reference,reference?v===reference[i]:false)))}
const waitFrame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
export async function boot(sdk){
 // English is the supported language; all other Bridge languages fall back to English.
 const lang=sdk?.platform?.language||'en';document.documentElement.lang=lang==='en'?lang:'en';
 const mobile=sdk?.device?.type==='mobile'||sdk?.device?.type==='tablet'||(!sdk&&matchMedia('(pointer:coarse)').matches);
 const css=document.createElement('link');css.rel='stylesheet';css.href='./style.css';
 const loaded=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject});document.head.append(css);await loaded;
 sdk?.setGameLoadingProgress(35);
 let loadedSave=[];
 try{loadedSave=await sdk?.storage?.get(KEYS)??[]}catch(e){console.warn('Progress could not be loaded',e)}
 let progress=cleanProgress(loadedSave[0]),muted=loadedSave[1]===true||loadedSave[1]==='true';
 let index=Math.min(progress.next,5),p=newPuzzle(index),selected=nextTrace(p)||{row:0,col:0,dir:1},suggestion=null;
 let userPaused=false,hostPaused=false,hostAudio=sdk?.platform?.isAudioEnabled!==false,hidden=document.hidden,help=false,preview=false,
  adPending=['loading','opened'].includes(sdk?.advertisement?.interstitialState),adNext=null,result=progress.next===6,
  started=false,activated=false,ready=false,firstAction=false,saveQueue=Promise.resolve(),renderBusy=false,dialogFocus=null;
 const telemetry=new ProgressTelemetry(sdk),sound=new WorkshopAudio();
 document.body.innerHTML=VIEW;document.body.classList.toggle('touch-ui',mobile);
 const blocked=()=>userPaused||hostPaused||hidden||help||preview||adPending||result||!ready;
 const active=()=>started&&!blocked();
 const notify=s=>{$('sr').textContent=s};
 const persist=(keys=KEYS,values=[JSON.stringify(progress),muted])=>{
  if(!sdk?.storage)return Promise.resolve();
  saveQueue=saveQueue.then(()=>sdk.storage.set(keys,values)).catch(e=>console.warn('Progress could not be saved',e));
  return saveQueue
 };
 function syncAudio(){
  sound.sync({allowed:hostAudio,muted,paused:userPaused||hostPaused||hidden||help||preview||adPending||!ready,musicPaused:!started||result,activated});
  $('sound').setAttribute('aria-pressed',String(muted||!hostAudio));$('sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
  $('sound').title=!hostAudio?'Sound muted by platform':muted?'Unmute sound':'Mute sound';
 }
 function syncPause(){
  const show=!help&&!preview&&!result&&(userPaused||hostPaused||adPending||hidden);
  $('pause-layer').hidden=!show;$('help-layer').hidden=!help;$('blueprint-layer').hidden=!preview;$('result-layer').hidden=!result;
  document.querySelectorAll('.masthead,.workspace,.controls').forEach(el=>{el.inert=blocked()});
  $('pause-title').textContent=adPending?'Between commissions':hostPaused||hidden?'Workshop paused':'Let the glaze settle';
  $('pause-copy').textContent=adPending?'The next commission is ready after this break.':hostPaused||hidden?'Resume when the platform returns.':'Your current mosaic stays in place. Continue when you are ready.';
  $('resume').disabled=hostPaused||hidden||adPending;$('retry').disabled=hostPaused||hidden||adPending;
  $('next').disabled=adPending||hostPaused||hidden;$('replay').disabled=adPending||hostPaused||hidden;
  $('tiles').setAttribute('aria-disabled',String(blocked()));
  $('pins').querySelectorAll('button').forEach(b=>b.disabled=blocked());$('turn-left').disabled=blocked();$('turn-right').disabled=blocked();
  $('undo').disabled=blocked()||!p.history.length;$('trace').disabled=blocked()||!nextTrace(p);
  if(blocked())telemetry.resetGap();syncAudio()
 }
 function setSelection(r,c){
  if(!validPress(p.order.n,r,c))return;
  selected={row:r,col:c,dir:1};const n=p.order.n,b=$('board');
  b.style.setProperty('--sx',c/n*100+'%');b.style.setProperty('--sy',r/n*100+'%');b.style.setProperty('--span',2/n*100+'%');
  $('pins').querySelectorAll('button').forEach(btn=>{
   const chosen=Number(btn.dataset.r)===r&&Number(btn.dataset.c)===c;
   btn.classList.toggle('selected',chosen);btn.setAttribute('aria-pressed',String(chosen));
  });
 }
 function showPins(){
  const n=p.order.n;const pins=$('pins');pins.replaceChildren();
  for(let r=0;r<n-1;r++)for(let c=0;c<n-1;c++){
   const b=document.createElement('button');b.type='button';b.className='pin';b.dataset.r=r;b.dataset.c=c;
   b.style.left=(c+1)/n*100+'%';b.style.top=(r+1)/n*100+'%';b.setAttribute('aria-label','Select press at row '+(r+1)+', column '+(c+1));
   b.title='Select four tiles';b.innerHTML='<span></span>';
   b.addEventListener('click',()=>{if(blocked())return;activated=true;setSelection(r,c);suggestion=null;paintGuide();$('instruction').textContent='Press selected. Choose left or right.';syncAudio();sound.play('ui')});
   pins.append(b)
  }
  setSelection(selected.row,selected.col)
 }
 function paintGuide(){
  $('turn-left').classList.toggle('guided',suggestion?.dir===-1);$('turn-right').classList.toggle('guided',suggestion?.dir===1);
  $('selection').classList.toggle('guide',!!suggestion);
 }
 function paintBoard(initial=false){
  const n=p.order.n;
  $('board').style.setProperty('--n',n);paintTiles($('tiles'),p.board,n,p.order.target);
  if(initial){paintTiles($('goal'),p.order.target,n,null);showPins()}
  $('matched').textContent=matchCount(p.board,p.order.target)+' / '+n*n;$('moves').textContent=p.turns;$('hints').textContent=p.hints;
  $('order-index').textContent='COMMISSION '+String(index+1).padStart(2,'0')+' / 06';
  $('order-name').textContent=p.order.name;$('goal-note').textContent=mobile?'Tap to inspect full blueprint.':'Click to inspect full blueprint.';
  $('app').dataset.theme=p.order.theme;
  $('milestones').replaceChildren(...ORDERS.map((o,i)=>{
   const d=document.createElement('span');d.className='milestone'+(progress.next>i?' done':'')+(i===index?' current':'');d.title=o.name;d.setAttribute('aria-label',o.name+(progress.next>i?' complete':i===index?' current':' ahead'));return d
  }));
  paintGuide();syncPause()
 }
 function begin(){
  if(started)return;activated=true;started=true;syncAudio();
  telemetry.send('progression_started',{step_id:'commission_'+(index+1),step_index:index+1,board_size:p.order.n});
  sdk?.platform?.sendMessage('level_started',{level:String(index+1)});
 }
 function markTutorial(){
  if(firstAction||index!==0)return;firstAction=true;
  telemetry.send('tutorial_completed',{step_id:'first_press',step_index:1});
 }
 function doTurn(dir){
  if(blocked()||renderBusy)return;
  begin();const before=matchCount(p.board,p.order.target);
  if(!press(p,selected.row,selected.col,dir))return;
  markTutorial();suggestion=null;const after=matchCount(p.board,p.order.target);
  paintBoard();
  $('selection').animate?.([{opacity:.65,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:160,easing:'ease-out'});
  $('feedback').textContent=after>before?'Glaze aligned · +'+(after-before):after<before?'Explore another turn':'Press rotated · '+after+' correct';
  $('instruction').textContent=p.solved?'Blueprint restored.':p.turns===1?'Good. The motifs turn with their tiles.':'Match the blueprint; trace if you need a nudge.';
  notify(after+' tiles matched out of '+p.board.length);sound.play(after>before?'match':'turn');
  if(p.solved)complete()
 }
 function doUndo(){
  if(blocked()||!undo(p))return;begin();suggestion=null;paintBoard();$('feedback').textContent='Previous turn reversed.';sound.play('ui');
  if(p.solved)complete()
 }
 function trace(){
  if(blocked())return;const m=nextTrace(p);if(!m)return;
  p.hints++;suggestion=m;setSelection(m.row,m.col);paintBoard();$('instruction').textContent='Trace: turn '+(m.dir===1?'right':'left')+' at the highlighted rivet.';$('feedback').textContent='One reversible step highlighted.';
  notify($('instruction').textContent);activated=true;syncAudio();sound.play('ui')
 }
 function complete(){
  if(result)return;result=true;
  const usedHints=p.hints>0;progress=recordCompletion(progress,index,p.turns);
  const data={step_id:'commission_'+(index+1),step_index:index+1,board_size:p.order.n,assisted:usedHints,moves_band:p.turns<=p.order.turns?'at_or_below_scramble':p.turns<=p.order.turns*2?'within_double':'above_double'};
  telemetry.send('progression_completed',data);sdk?.platform?.sendMessage('level_completed',{level:String(index+1)});
  if(index===5)telemetry.send('atlas_completed',{step_id:'atlas',step_index:6});
  persist(['kiln_atlas_progress'],[JSON.stringify(progress)]);
  showResult();syncPause();sound.play('finish');$('next').focus()
 }
 function showResult(){
  const final=index===5;
  $('result-kicker').textContent=final?'ATLAS COMPLETE':'COMMISSION COMPLETE';
  $('result-title').textContent=final?'The Atlas is whole':'Fired to perfection';
  $('result-copy').textContent=final?'All six commissions are restored. Start a fresh atlas whenever you like.':p.order.name+' is glazed and archived. Ready for the next design?';
  paintTiles($('result-mosaic'),p.order.target,p.order.n,null);
  $('result-turns').textContent=p.turns||progress.best[index]||'—';$('result-hints').textContent=p.turns?p.hints:'—';$('result-best').textContent=progress.best[index]||'—';
  $('next').textContent=final?'New atlas':'Next commission';
 }
 function abandon(reason){
  if(started&&!result&&!p.solved)telemetry.send('progression_failed',{step_id:'commission_'+(index+1),step_index:index+1,reason});
 }
 function loadOrder(i){
  sound.stopEffects();index=i;p=newPuzzle(i);selected=nextTrace(p)||{row:0,col:0,dir:1};suggestion=i===0&&!firstAction?nextTrace(p):null;
  result=false;started=false;userPaused=false;help=false;preview=false;
  $('instruction').textContent=suggestion?'Start with the highlighted turn.':'Select a brass rivet, then turn the press.';
  $('feedback').textContent='Restore the pattern.';paintBoard(true);
 }
 async function restart(){if(adPending||hostPaused||hidden)return;abandon('restart');loadOrder(index);syncPause();$('turn-right').focus()}
 function fresh(){
  progress={next:0,best:progress.best.slice()};persist(['kiln_atlas_progress'],[JSON.stringify(progress)]);loadOrder(0);$('turn-right').focus()
 }
 function finishAd(){
  if(adNext===null)return;
  const i=adNext;adNext=null;adPending=false;loadOrder(i);syncPause();
  if(!hostPaused&&!hidden)$('turn-right').focus()
 }
 async function continueOrder(){
  if(!result||adPending||hostPaused||hidden)return;
  if(index===5){fresh();return}
  // Only request ads at completed commission transitions, with no custom cooldown.
  await saveQueue;if(adPending||!result||hostPaused||hidden)return;
  if(!sdk?.advertisement?.isInterstitialSupported){loadOrder(index+1);$('turn-right').focus();return}
  adNext=index+1;adPending=true;result=false;syncPause();
  try{sdk.advertisement.showInterstitial('commission_completed')}
  catch(e){console.warn('Interstitial unavailable',e);finishAd()}
 }
 function receiveAd(s){
  if(s==='opened'||s==='loading'){adPending=true;syncPause()}
  if(s==='closed'||s==='failed'){adPending=false;if(adNext!==null)finishAd();else syncPause()}
 }
 const ev=sdk?.EVENT_NAME;if(ev){
  sdk.platform?.on(ev.PAUSE_STATE_CHANGED,value=>{hostPaused=!!value;syncPause()});
  sdk.platform?.on(ev.AUDIO_STATE_CHANGED,value=>{hostAudio=!!value;syncAudio()});
  sdk.advertisement?.on(ev.INTERSTITIAL_STATE_CHANGED,receiveAd)
 }
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;syncPause()});
 document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{
  if(blocked()||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter'))return;
  const k=e.key.toLowerCase();
  if(['arrowleft','arrowright','arrowup','arrowdown','q','e','u'].includes(k))e.preventDefault();else return;
  const n=p.order.n;
  if(k==='q')doTurn(-1);else if(k==='e')doTurn(1);else if(k==='u')doUndo();
  else{setSelection(Math.max(0,Math.min(n-2,selected.row+(k==='arrowdown'?1:k==='arrowup'?-1:0))),Math.max(0,Math.min(n-2,selected.col+(k==='arrowright'?1:k==='arrowleft'?-1:0))));suggestion=null;paintGuide()}
 });
 $('turn-left').onclick=()=>doTurn(-1);$('turn-right').onclick=()=>doTurn(1);$('undo').onclick=doUndo;$('trace').onclick=trace;
 $('sound').onclick=()=>{activated=true;muted=!muted;persist(['kiln_atlas_mute'],[muted]);syncAudio();sound.play('ui')};
 $('pause').onclick=()=>{if(blocked())return;dialogFocus=document.activeElement;userPaused=true;syncPause();$('resume').focus()};
 $('resume').onclick=()=>{if(hostPaused||adPending||hidden)return;userPaused=false;syncPause();dialogFocus?.focus?.()};
 $('retry').onclick=restart;
 $('help').onclick=()=>{if(blocked())return;dialogFocus=document.activeElement;help=true;syncPause();$('help-close').focus()};
 $('help-close').onclick=()=>{help=false;syncPause();dialogFocus?.focus?.()};
 $('goal-open').onclick=()=>{if(blocked())return;dialogFocus=document.activeElement;preview=true;paintTiles($('blueprint-large'),p.order.target,p.order.n,null);syncPause();$('blueprint-close').focus()};
 $('blueprint-close').onclick=()=>{preview=false;syncPause();dialogFocus?.focus?.()};
 $('next').onclick=continueOrder;$('replay').onclick=()=>{if(hostPaused||hidden||adPending)return;loadOrder(index);$('turn-right').focus()};
 if(mobile){$('turn-left').title='Turn left';$('turn-right').title='Turn right';$('undo').title='Undo'}
 $('key-help').textContent=mobile?'Tap a rivet and use the large turn buttons.':'Arrow keys select a rivet; Q turns left, E turns right, U undoes.';
 const tick=t=>{telemetry.tick(t,active());requestAnimationFrame(tick)};
 if(result){p.board=p.order.target.slice();p.solved=true;showResult()}else if(index===0){suggestion=nextTrace(p);$('instruction').textContent='Start with the highlighted turn.'}
 ready=true;paintBoard(true);sdk?.setGameLoadingProgress(100);await waitFrame();sdk?.platform?.sendMessage('game_ready');requestAnimationFrame(tick)
}
