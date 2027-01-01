import {VERSION,EDITIONS,makePuzzle,letters,full,correct,put,remove,undo,hint,cleanProgress,record} from './model.mjs';
import {drawPlate} from './art.mjs';
import {PressAudio} from './audio.mjs';
import {ProgressTelemetry} from './telemetry.mjs';
const $=id=>document.getElementById(id),KEYS=['pressmarks_progress','pressmarks_mute'];
const markup=`<div id="app">
<header><div class="brand"><div class="mark" aria-hidden="true">P</div><div><h1>Pressmarks</h1><small>The Folded Gazette</small></div></div><div class="head-actions"><button id="sound" aria-label="Mute sound" aria-pressed="false">Sound</button><button id="help" aria-label="How to play">?</button><button id="pause" aria-label="Pause">Ⅱ</button></div></header>
<main id="field">
<section class="gazette" aria-label="Edition progress">
 <div class="topline"><span id="issue-number" class="eyebrow"></span><span id="issue-tag" class="eyebrow"></span></div>
 <div class="masthead"><h2 id="issue-title"></h2><p>Restoration desk</p></div>
 <div class="plate"><canvas id="plate" aria-label="An original illustration revealed as the edition is restored"></canvas></div>
 <div id="print-caption">Restore six words to ink the illustration.</div>
 <div id="impressions" class="impressions" aria-label="Six word impressions"></div>
 <div class="edition-track"><span class="eyebrow" id="total"></span><div id="edition-dots" class="edition-dots" aria-label="Six editions"></div></div>
</section>
<section class="compose" aria-label="Typesetting desk">
 <div class="compose-top"><span class="eyebrow" id="word-number"></span><span class="score" id="clean-count"></span></div>
 <div class="clue-card"><span class="eyebrow">Set the missing word</span><h3 id="clue"></h3></div>
 <div class="stick" id="stick" role="group" aria-label="Word assembly slots"></div>
 <div class="type-tray"><div class="rackhead"><span class="eyebrow">Movable type</span><small>Tap letters in order</small></div><div id="rack" role="group" aria-label="Available letters"></div></div>
 <div class="actions"><button id="undo" aria-label="Undo last letter">Undo</button><button id="hint">Hint</button><button id="check" class="primary">Print word</button></div>
 <div id="feedback" class="feedback" role="status" aria-live="polite"></div>
 <div class="keys">Keyboard: letters · Backspace undo · Enter print</div>
</section></main>
<div id="overlay" class="overlay" hidden><section class="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title"><div class="seal" id="seal" aria-hidden="true">P</div><span class="eyebrow" id="panel-label"></span><h2 id="panel-title"></h2><p id="panel-copy"></p><div class="result-stats" id="panel-stats"></div><div class="panel-buttons"><button class="primary" id="primary"></button><button id="secondary"></button></div></section></div>
<div id="host-status" hidden role="status"></div><div id="sr" class="sr" aria-live="polite"></div>
</div>`;
const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
export async function boot(sdk){
 const preferred=sdk ? sdk.platform.language : 'en';const supported=['en'];document.documentElement.lang=supported.includes(preferred)?preferred:'en';
 const css=document.createElement('link');css.rel='stylesheet';css.href='style.css';const styleReady=new Promise((res,rej)=>{css.onload=res;css.onerror=rej});document.head.append(css);await styleReady;sdk?.setGameLoadingProgress(35);
 const saved=await (sdk?.storage?.get(KEYS)??Promise.resolve([])).catch(()=>[]);
 let progress=cleanProgress(saved[0]),muted=saved[1]===true||saved[1]==='true',edition=Math.min(progress.next,5),index=0,variant=0,p=makePuzzle(edition,index),clean=0,done=[],started=false,ready=false,activated=false,modal=progress.next===6?'campaign':null,hostPause=false,hostAudio=sdk?.platform?.isAudioEnabled!==false,hidden=document.hidden,adPending=['opened','loading'].includes(sdk?.advertisement?.interstitialState),afterAd=null,saveQ=Promise.resolve(),feedback='The red letter is already set. Tap the missing letters.',kind='',replaying=false;
 document.body.innerHTML=markup;document.addEventListener('contextmenu',e=>e.preventDefault());
 const sound=new PressAudio(),tele=new ProgressTelemetry(sdk);
 const def=()=>EDITIONS[edition];const play=()=>ready&&!modal&&!hostPause&&!hidden&&!adPending&&index<6;const active=()=>play()&&started;
 const emit=(name,data)=>tele.send(name,data);
 const message=(name,params)=>{try{sdk?.platform?.sendMessage(name,params)}catch{}};
 const step=()=>({step_id:'edition_'+(edition+1),step_index:edition+1});
 const persist=()=>{if(sdk?.storage){let values=[JSON.stringify(progress),muted];saveQ=saveQ.then(()=>sdk.storage.set(KEYS,values)).catch(()=>{})}};
 function syncAudio(){sound.sync({allowed:hostAudio,muted,paused:hostPause||hidden||adPending||!ready||modal==='pause'||modal==='help',activated,musicPaused:!started||!!modal});$('sound').textContent=muted?'Muted':'Sound';$('sound').setAttribute('aria-pressed',String(muted));$('sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound')}
 function activate(){activated=true;syncAudio()}
 function begin(){if(started)return;started=true;message('level_started',{level:String(edition+1)});emit('progression_started',step());activate()}
 function setFeedback(t,k=''){feedback=t;kind=k;$('feedback').textContent=t;$('feedback').className='feedback '+k}
 function lockControls(){
  const off=!play();
  $('field').inert=!!modal||hostPause||adPending||hidden;
  $('help').disabled=off;$('pause').disabled=off;$('sound').disabled=!ready||hostPause||adPending;
  document.querySelectorAll('.type').forEach((b,i)=>b.disabled=off||p.slots.includes(i));
  document.querySelectorAll('.slot').forEach((b,i)=>b.disabled=off||i===p.anchor||p.slots[i]===null);
  $('undo').disabled=off||!p.slots.some(x=>x!==null);$('hint').disabled=off||correct(p);$('check').disabled=off||!full(p);
  $('host-status').hidden=!hostPause&&!adPending;$('host-status').textContent=adPending?'Press paused for break':'Press paused';
  $('primary').disabled=hostPause||adPending;$('secondary').disabled=hostPause||adPending;
 }
 function paint(){drawPlate($('plate'),edition,index,def().color)}
 function renderPuzzle(){
  $('clue').textContent=index===6?'Edition restored.':p.clue;$('word-number').textContent='Word '+Math.min(6,index+1)+' of 6';$('clean-count').textContent='Clean prints '+clean+'/6';
  $('stick').style.setProperty('--slots',p.word.length);
  let current=letters(p),next=p.slots.findIndex((x,i)=>x===null&&i!==p.anchor);
  // Stable buttons preserve focus on controls while puzzle state updates.
  if($('stick').children.length!==p.word.length){$('stick').replaceChildren(...Array.from({length:p.word.length},(_,i)=>{let b=document.createElement('button');b.onclick=()=>erase(i);return b}))}
  [...$('stick').children].forEach((b,i)=>{b.className='slot '+(i===p.anchor?'anchor':current[i]?'filled':i===next?'next':'');b.textContent=current[i]||'';b.setAttribute('aria-label',i===p.anchor?'Fixed letter '+current[i]:current[i]?'Remove '+current[i]+' from position '+(i+1):'Empty position '+(i+1))});
  if($('rack').children.length!==p.rack.length){$('rack').replaceChildren(...p.rack.map((_,i)=>{let b=document.createElement('button');b.className='type';b.onclick=()=>place(i);return b}))}
  [...$('rack').children].forEach((b,i)=>{b.textContent=p.rack[i];b.setAttribute('aria-label','Letter '+p.rack[i]);b.dataset.letter=p.rack[i]});
  lockControls();
 }
 function renderEdition(){
  let d=def();document.documentElement.style.setProperty('--accent',d.color);$('issue-number').textContent='Edition '+(edition+1)+' / 6';$('issue-tag').textContent=d.tag;$('issue-title').textContent=d.name;
  $('impressions').replaceChildren(...Array.from({length:6},(_,i)=>{let s=document.createElement('span');s.className=i<index?'done':i===index?'current':'';s.textContent=i<index?d.words[i][0].slice(0,3)+'·':i+1;s.title=i<index?d.words[i][0]:'Word '+(i+1);return s}));
  $('total').textContent='Editions restored '+progress.next+'/6';$('edition-dots').replaceChildren(...EDITIONS.map((x,i)=>{let el=document.createElement('span');el.className=i===edition?'current':i<progress.next?'done':'';el.textContent=i+1;el.title=x.name;return el}));
  $('print-caption').textContent=index===6?'Complete impression — edition printed.':'Restore six words to reveal the engraving.';
  paint();renderPuzzle();setFeedback(feedback,kind)
 }
 function focusRack(i){const b=$('rack').children[i];if(b&&document.activeElement===b&&b.disabled)$('check').disabled?$('hint').focus({preventScroll:true}):$('check').focus({preventScroll:true})}
 function place(i){if(!play()||!put(p,i))return;begin();activate();sound.play('ui');setFeedback(full(p)?'Word set. Print to check your type.':'Set the next missing letter.');renderPuzzle();focusRack(i)}
 function erase(i){if(!play()||!remove(p,i))return;begin();sound.play('ui');setFeedback('Letter returned to the tray.');renderPuzzle()}
 function back(){if(!play()||!undo(p))return;begin();sound.play('ui');setFeedback('Last letter returned.');renderPuzzle()}
 function assist(){if(!play()||!hint(p))return;begin();sound.play('ui');setFeedback('Hint: the next correct letter is set.','good');renderPuzzle()}
 function check(){
  if(!play()||!full(p))return;begin();
  if(!correct(p)){p.mistakes++;sound.play('miss');setFeedback('Not quite. Tap a letter to lift it, or use Hint.','bad');renderPuzzle();return}
  let word=p.word;if(!p.mistakes&&!p.hints)clean++;done.push(word);index++;if(index<6)sound.play(index===3?'stamp':'print');
  if(edition===0&&index===1)emit('tutorial_completed',{tutorial:'first_word'});
  if(index===6){progress=record(progress,edition,clean);persist();message('level_completed',{level:String(edition+1)});emit('progression_completed',{...step(),clean_prints:clean});if(edition===5)emit('campaign_completed',{edition_count:6});setFeedback(word+' — edition restored!','good');renderEdition();open('result');sound.play('complete');return}
  p=makePuzzle(edition,index,variant);setFeedback(word+' printed! Set the next clue.','good');renderEdition();
 }
 function open(which){
  modal=which;$('overlay').hidden=false;let title,copy,primary,secondary,label,stats='',seal='P';
  if(which==='help'){label='TYPESETTER’S GUIDE';title='Restore a word';copy='Read the clue, then tap letters in order to fill the empty slots. The colored letter is fixed. Tap a placed letter to return it, use Undo or Hint if stuck, then Print word. Print six words to finish each edition.';primary='Back to press';secondary='Close'}
  else if(which==='pause'){label='PRESS PAUSED';title='Set a bookmark';copy='Your current word stays just as it is. Resume whenever you like, or restart this edition.';primary='Resume';secondary='Restart edition'}
  else if(which==='result'){label='EDITION RESTORED';title=def().name;copy='All six words printed. The engraving is complete. Continue to the next edition or replay for cleaner impressions.';primary=edition===5?'Finish gazette':'Next edition';secondary='Replay edition';seal='✓';stats='<span>Words<b>6/6</b></span><span>Clean prints<b>'+clean+'/6</b></span>'}
  else{label='GAZETTE COMPLETE';title='Hot off the press';copy='All six editions restored. Your illustrated gazette is complete. Replay any round by starting a new gazette.';primary='Print again';secondary='Replay final edition';seal='✓';stats='<span>Editions<b>6/6</b></span><span>Best clean<b>'+progress.bests.reduce((a,b)=>a+b,0)+'/36</b></span>'}
  $('seal').textContent=seal;$('panel-label').textContent=label;$('panel-title').textContent=title;$('panel-copy').textContent=copy;$('panel-stats').innerHTML=stats;$('panel-stats').hidden=!stats;$('primary').textContent=primary;$('secondary').textContent=secondary;lockControls();syncAudio();if(!adPending&&!hostPause)$('primary').focus({preventScroll:true});tele.resetGap()
 }
 function close(){modal=null;$('overlay').hidden=true;lockControls();syncAudio();tele.resetGap()}
 function start(ed){edition=ed;index=0;variant++;p=makePuzzle(edition,index,variant);clean=0;done=[];started=false;close();setFeedback('Read the clue. The colored letter is fixed.');renderEdition()}
 function finishAd(){adPending=false;let f=afterAd;afterAd=null;if(f)f();lockControls();syncAudio();tele.resetGap()}
 function naturalBreak(fn){if(adPending)return;if(!sdk?.advertisement?.isInterstitialSupported){fn();return}afterAd=fn;adPending=true;lockControls();syncAudio();tele.resetGap();try{sdk.advertisement.showInterstitial('edition_printed')}catch{finishAd()}}
 function restart(){if(started&&index<6)emit('progression_failed',{...step(),reason:'restart'});start(edition)}
 $('undo').onclick=back;$('hint').onclick=assist;$('check').onclick=check;
 $('sound').onclick=()=>{if(!ready||hostPause||adPending)return;muted=!muted;activate();persist();if(!muted)sound.play('ui')};
 $('pause').onclick=()=>{if(!play())return;if(started)message('level_paused',{level:String(edition+1)});open('pause')};
 $('help').onclick=()=>{if(!play())return;if(started)message('level_paused',{level:String(edition+1)});open('help')};
 $('primary').onclick=()=>{if(adPending||hostPause)return;activate();if(modal==='pause'||modal==='help'){close();if(started)message('level_resumed',{level:String(edition+1)});return}if(modal==='result'){const fn=()=>edition===5?open('campaign'):start(edition+1);if(edition===1||edition===3||edition===5)naturalBreak(fn);else fn();return}if(modal==='campaign')start(0)};
 $('secondary').onclick=()=>{if(adPending||hostPause)return;activate();if(modal==='help'){close();if(started)message('level_resumed',{level:String(edition+1)});return}if(modal==='pause'){restart();return}if(modal==='result')start(edition);else if(modal==='campaign')start(5)};
 window.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){if(modal==='pause'||modal==='help'){e.preventDefault();if(!adPending&&!hostPause)$('primary').click()}else if(play())$('pause').click();return}if(!play())return;let k=e.key.toUpperCase();if(/^[A-Z]$/.test(k)){e.preventDefault();let id=p.rack.findIndex((l,i)=>l===k&&!p.slots.includes(i));if(id>=0)place(id)}else if(e.key==='Backspace'){e.preventDefault();back()}else if(e.key==='Enter'&&full(p)){e.preventDefault();check()}});
 if(sdk){sdk.platform.on(sdk.EVENT_NAME.AUDIO_STATE_CHANGED,v=>{hostAudio=v!==false;syncAudio()});sdk.platform.on(sdk.EVENT_NAME.PAUSE_STATE_CHANGED,v=>{hostPause=!!v;lockControls();syncAudio();tele.resetGap()});sdk.advertisement.on(sdk.EVENT_NAME.INTERSTITIAL_STATE_CHANGED,v=>{if(v==='loading'||v==='opened'){adPending=true;lockControls();syncAudio();tele.resetGap()}else if(v==='closed'||v==='failed')finishAd()})}
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;lockControls();syncAudio();tele.resetGap()});
 if(window.ResizeObserver)new ResizeObserver(paint).observe($('plate'));window.addEventListener('resize',paint);
 let raf=now=>{tele.tick(now,active());requestAnimationFrame(raf)};
 renderEdition();sdk?.setGameLoadingProgress(85);await frame();ready=true;lockControls();syncAudio();if(modal==='campaign')open('campaign');sdk?.setGameLoadingProgress(100);message('game_ready');requestAnimationFrame(raf)
}
