import {VERSION,PORTS,CARGO,FLEET,SHIFTS,startShift,options,recommend,dispatch,advance,success,cleanProgress,record} from './model.mjs';
import {HarborScene} from './harbor.mjs';
import {QuayAudio} from './audio.mjs';
import {ProgressTelemetry} from './telemetry.mjs';
const $=id=>document.getElementById(id),KEYS=['tern_quay_progress','tern_quay_mute'];
const view=`<div id="app">
<header><div class="brand"><div class="brandmark" aria-hidden="true"><i></i><b></b></div><div><h1>Tern Quay</h1><span>SUPPLY DISPATCH</span></div></div><div class="headerbtn"><button id="sound" class="icon" aria-label="Mute sound"><i class="sound-glyph"></i></button><button id="help" class="icon" aria-label="How to play">?</button><button id="pause" class="icon" aria-label="Pause"><i class="pause-glyph"></i></button></div></header>
<main>
 <section class="chart"><div class="shiftline"><div><div id="shift-index" class="label"></div><h2 id="shift-name"></h2></div><div class="metre"><b id="delivered"></b><span>CONTRACTS</span></div><div class="metre"><b id="fuel"></b><span>FUEL</span></div></div><div class="map"><canvas id="harbor" aria-label="Illustrated harbor and route map"></canvas><div class="map-tag"><i></i><span id="tide"></span></div></div><div class="harbor-log" role="status" id="log"></div><div class="progressbar" id="progressbar"></div></section>
 <section class="dispatch"><div class="sectiontitle"><div><span class="label">INCOMING MANIFESTS</span><h2>Choose a contract</h2></div><span id="goal" class="goal"></span></div><div id="orders" class="orders"></div><div class="sectiontitle fleettitle"><div><span class="label">AVAILABLE FLEET</span><h2>Choose a vessel</h2></div><span class="goal">Cost / ETA</span></div><div id="fleet" class="fleet"></div><div id="detail" class="detail"></div></section>
</main>
<footer><button id="wait" class="secondary" aria-label="Advance one tide turn">Advance tide</button><button id="send" class="primary">Dispatch cargo</button></footer>
<div id="overlay" class="overlay" hidden><section class="panel" role="dialog" aria-modal="true" aria-labelledby="panel-title"><span id="panel-label" class="label"></span><h2 id="panel-title"></h2><div id="panel-text"></div><div id="result-stats" class="resultstats"></div><div class="panelbuttons"><button id="panel-primary" class="primary"></button><button id="panel-secondary" class="secondary"></button></div></section></div>
<div id="live" class="sr" aria-live="polite"></div></div>`;
const frames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
export async function boot(sdk){
 const lang=sdk?.platform?.language||'en';document.documentElement.lang=lang==='en'?lang:'en';
 const link=document.createElement('link');link.rel='stylesheet';link.href='style.css';const loaded=new Promise((r,j)=>{link.onload=r;link.onerror=j});document.head.append(link);await loaded;sdk?.setGameLoadingProgress(35);
 let saved=[];try{saved=await sdk?.storage?.get(KEYS)??[]}catch{}
 let progress=cleanProgress(saved[0]),muted=saved[1]===true||saved[1]==='true',shift=Math.min(progress.next,5),s=startShift(shift);
 let chosen=s.active[0].id,boat=recommend(s,s.active[0]),hostAudio=sdk?.platform?.isAudioEnabled!==false,hostPause=false,hidden=document.hidden,modal=progress.next===6?'atlas':null,adPending=['opened','loading'].includes(sdk?.advertisement?.interstitialState),ready=false,started=false,activated=false,first=false,anim=0,saveQ=Promise.resolve();
 const tele=new ProgressTelemetry(sdk),sound=new QuayAudio();
 document.body.innerHTML=view;document.addEventListener('contextmenu',e=>e.preventDefault());let harbor=new HarborScene($('harbor'));
 const block=()=>!ready||!!modal||adPending||hostPause||hidden;const active=()=>started&&!block();
 const persist=()=>{if(sdk?.storage)saveQ=saveQ.then(()=>sdk.storage.set(KEYS,[JSON.stringify(progress),muted])).catch(()=>{});return saveQ};
 function audioSync(){sound.sync({allowed:hostAudio,muted,paused:hostPause||hidden||adPending||modal==='pause'||modal==='help'||!ready,activated,musicPaused:!started||!!modal});$('sound').classList.toggle('muted',muted||!hostAudio);$('sound').setAttribute('aria-pressed',String(muted||!hostAudio));$('sound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound')}
 function ensureChoice(){let o=s.active.find(x=>x.id===chosen);if(!o){o=s.active[0];chosen=o?.id??-1;boat=recommend(s,o)}else if(!options(s,o,boat)?.valid)boat=recommend(s,o)}
 function action(){if(!started){started=true;tele.send('progression_started',{step_id:'shift_'+(shift+1),step_index:shift+1});sdk?.platform?.sendMessage('level_started',{level:String(shift+1)})}activated=true;audioSync()}
 function eventClick(){activated=true;audioSync();sound.play('ui')}
 function render(){let o=s.active.find(x=>x.id===chosen),p=options(s,o,boat);
 $('shift-index').textContent='SHIFT '+String(shift+1).padStart(2,'0')+' / 06';$('shift-name').textContent=s.def.name;
 $('delivered').textContent=s.complete+'/'+s.def.n;$('fuel').textContent=s.fuel;$('tide').textContent='Tide '+s.turn;
 $('goal').textContent='Goal '+s.def.target+' secured';
 $('log').textContent=s.log||'First manifest selected. Choose a ship and dispatch.';
 $('progressbar').innerHTML=SHIFTS.map((_,i)=>'<i class="'+(i<progress.next?'done':i===shift?'current':'')+'"></i>').join('');
 $('orders').replaceChildren(...s.active.map(o=>{let b=document.createElement('button');b.className='order '+(chosen===o.id?'selected':'');b.dataset.order=o.id;b.setAttribute('aria-pressed',String(chosen===o.id));b.style.setProperty('--accent',CARGO[o.cargo].color);b.innerHTML='<div class="orderhead"><span class="cargo '+CARGO[o.cargo].kind+'"><i></i></span><strong>'+o.left+'<small>/'+o.total+'</small></strong></div><div class="port">'+PORTS[o.port].name+'</div><div class="cargo-name">'+CARGO[o.cargo].name+'</div><div class="deadline '+(o.due-s.turn<=3?'soon':'')+'">Due tide '+o.due+'</div>';b.onclick=()=>{if(block())return;eventClick();chosen=o.id;boat=recommend(s,o);render()};return b}));
 $('fleet').replaceChildren(...FLEET.map((f,i)=>{let p=options(s,o,i),b=document.createElement('button');b.className='vessel '+(boat===i?'selected ':'')+(s.fleet[i]>s.turn?'busy':'');b.dataset.boat=i;b.style.setProperty('--boat',f.color);b.setAttribute('aria-pressed',String(boat===i));b.innerHTML='<div class="boathead"><span class="ship"><i></i></span><strong>'+f.cap+'<small> crates</small></strong></div><div class="vessel-name">'+f.name+'</div><div class="vessel-type">'+f.type+'</div><div class="boat-info">'+(s.fleet[i]>s.turn?'Back at '+s.fleet[i]:p?(p.ontime?p.cost+' fuel · '+p.eta+' tide':'Too late'):'Ready')+'</div>';b.onclick=()=>{if(block())return;eventClick();boat=i;render()};return b}));
 $('detail').textContent=p?(p.valid?'Send '+p.load+' crates · arrives tide '+(s.turn+p.eta)+' · costs '+p.cost+' fuel':!p.ready?'Vessel returning at tide '+s.fleet[boat]+'. Choose another or advance.':!p.ontime?'Arrival would miss the deadline. Choose a faster vessel.':'Not enough fuel for this trip.'):'Choose a contract and available vessel. Advance tide if the fleet is returning.';
 $('send').disabled=block()||!p?.valid;$('send').textContent=p?.valid?'Dispatch '+p.load+' crate'+(p.load!==1?'s':''):'Dispatch cargo';$('wait').disabled=block();
 sync()
 }
 function sync(){let show=!!modal||hostPause||hidden||adPending;$('overlay').hidden=!show;document.querySelectorAll('header,main,footer').forEach(el=>el.inert=block());if(block())tele.resetGap();audioSync();
 if(!show)return;let m=modal??'host',label,title,text,stats='',pri,sec,disabled=adPending||hostPause||hidden;
 if(m==='help'){label='DISPATCH MANUAL';title='Supply the islands';text='<p>Select a manifest, then a vessel. Each dispatch moves the tide forward one turn. The vessel carries up to its capacity, uses fuel, and returns after travel.</p><p>Deliver before the due tide. Smaller boats use less fuel; larger boats avoid split loads. Advance tide if boats need to return. Secure the shift goal to unlock the next shift.</p>';pri='Back to harbour';sec='';}
 else if(m==='result'||m==='atlas'){let won=m==='atlas'||success(s);label=m==='atlas'?'HARBOUR MASTER':won?'SHIFT SECURED':'SHIFT SHORTFALL';title=m==='atlas'?'All six shifts secured':won?(shift===5?'Harbour master!':'Smooth sailing'):'Try a new route';text=m==='atlas'?'<p>The island supply network is running. Replay the final shift, or begin a new dispatch campaign.</p>':won?'<p>Contracts secured. Your harbour record is saved. Try a more efficient fleet, or continue to the next shift.</p>':'<p>Some manifests expired or fuel ran low. Try smaller boats for light cargo, larger boats for big orders, and keep deadlines in view.</p>';stats=m==='atlas'?'':('<div><span>Secured</span><b>'+s.complete+'/'+s.def.n+'</b></div><div><span>Fuel left</span><b>'+s.fuel+'</b></div><div><span>Score</span><b>'+s.score+'</b></div>');pri=won?(shift===5?'New campaign':'Next shift'):'Retry shift';sec=won?'Replay shift':'Close & retry';}
 else{label='HARBOUR PAUSED';title=adPending?'A break between shifts':hostPause||hidden?'Harbour paused':'Chart at rest';text='<p>'+ (adPending?'The next shift will open after the break.':'Your dispatch board stays in place. Continue whenever you are ready.')+'</p>';pri='Resume';sec='Restart shift'}
 $('panel-label').textContent=label;$('panel-title').textContent=title;$('panel-text').innerHTML=text;$('result-stats').innerHTML=stats;$('panel-primary').textContent=pri;$('panel-secondary').textContent=sec;$('panel-secondary').hidden=!sec;$('panel-primary').disabled=disabled;$('panel-secondary').disabled=disabled;
 }
 function complete(){if(!s.done)return;let won=success(s);tele.send(won?'progression_completed':'progression_failed',{step_id:'shift_'+(shift+1),step_index:shift+1});if(won)sdk?.platform?.sendMessage('level_completed',{level:String(shift+1)});if(won){progress=record(progress,s);persist();if(shift===5)tele.send('campaign_completed',{campaign_id:'supply_dispatch'})}modal='result';started=false;audioSync();sound.play('complete')}
 function newShift(i){shift=i;s=startShift(shift);chosen=s.active[0].id;boat=recommend(s,s.active[0]);modal=null;started=false;anim=0;render();$('send').focus()}
 function restart(i){if(started&&!s.done)tele.send('progression_failed',{step_id:'shift_'+(shift+1),step_index:shift+1});newShift(i)}
 let afterAd=null;
 function finishAd(){if(!adPending)return;adPending=false;const f=afterAd;afterAd=null;f?.();render()}
 function breakTo(i){if(adPending)return;let adv=sdk?.advertisement;if(!adv?.isInterstitialSupported){newShift(i);return}adPending=true;afterAd=()=>newShift(i);render();try{let r=adv.showInterstitial('shift_completed');if(r?.then)r.catch(finishAd);if(['closed','failed'].includes(adv.interstitialState))finishAd()}catch{finishAd()}}
 const E=sdk?.EVENT_NAME; if(E){sdk.platform?.on(E.AUDIO_STATE_CHANGED,v=>{hostAudio=v!==false;audioSync()});sdk.platform?.on(E.PAUSE_STATE_CHANGED,v=>{hostPause=!!v;render()});sdk.advertisement?.on(E.INTERSTITIAL_STATE_CHANGED,v=>{if(v==='opened'||v==='loading'){adPending=true;render()}else if(v==='closed'||v==='failed')finishAd()})}
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;render()});
 $('send').onclick=()=>{if(block())return;let before=s.complete;if(!options(s,s.active.find(x=>x.id===chosen),boat)?.valid)return;action();if(dispatch(s,chosen,boat)){anim=performance.now();sound.play(s.complete>before?'secured':'dispatch');if(!first){first=true;tele.send('tutorial_completed',{tutorial_id:'first_dispatch'})}ensureChoice();complete();render();$('live').textContent=s.log}};
 $('wait').onclick=()=>{if(block())return;action();advance(s);sound.play('ui');ensureChoice();complete();render()};
 $('sound').onclick=()=>{if(block())return;activated=true;muted=!muted;persist();audioSync()};$('pause').onclick=()=>{if(block())return;eventClick();modal='pause';render();$('panel-primary').focus()};
 $('help').onclick=()=>{if(block())return;eventClick();modal='help';render();$('panel-primary').focus()};
 $('panel-primary').onclick=()=>{if(adPending||hostPause||hidden)return;eventClick();if(modal==='result'||modal==='atlas'){if(modal==='atlas')newShift(0);else if(success(s))breakTo(shift===5?0:shift+1);else breakTo(shift)}else{modal=null;render();$('send').focus()}};
 $('panel-secondary').onclick=()=>{if(adPending||hostPause||hidden)return;eventClick();if(modal==='result')breakTo(shift);else restart(shift)};
 // Real media files decoded by the browser after initialization. Wait for first scene assets.
 await Promise.all(Object.values(sound.clips).map(a=>new Promise((resolve,reject)=>{if(a.readyState>=2){resolve();return}const timer=setTimeout(()=>reject(Error('Audio asset load timeout')),12000);a.addEventListener('loadeddata',()=>{clearTimeout(timer);resolve()},{once:true});a.addEventListener('error',()=>{clearTimeout(timer);reject(Error('Audio asset load failed'))},{once:true})})));
 sdk?.setGameLoadingProgress(85);ready=true;render();await frames();sdk?.setGameLoadingProgress(100);sdk?.platform?.sendMessage('game_ready');
 function tick(now){tele.tick(now,active());if(!hidden)harbor.draw(s,chosen,boat,now,anim);requestAnimationFrame(tick)}requestAnimationFrame(tick);
}
