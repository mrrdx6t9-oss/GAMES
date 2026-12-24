(()=>{const handlers={},calls=window.__calls=[],key='kite-current-test-only';
const events={AUDIO_STATE_CHANGED:'audio',PAUSE_STATE_CHANGED:'pause',INTERSTITIAL_STATE_CHANGED:'interstitial'};
const emit=(k,v)=>{for(const fn of handlers[k]||[])fn(v)},on=(k,fn)=>(handlers[k]??=[]).push(fn);
const sdk=window.bridge={gameVersion:'',EVENT_NAME:events,
 initialize:async()=>{calls.push(['init',sdk.gameVersion]);await new Promise(r=>setTimeout(r,35))},
 setGameLoadingProgress:n=>calls.push(['loading',n]),
 platform:{language:'en',isAudioEnabled:true,on,sendMessage:(...args)=>calls.push(['message',...args])},
 device:{type:matchMedia('(pointer:coarse)').matches?'mobile':'desktop'},
 storage:{get:async keys=>{calls.push(['get',keys]);const obj=JSON.parse(sessionStorage.getItem(key)||'{}');return keys.map(k=>obj[k]??null)},set:async(keys,values)=>{calls.push(['set',keys,values]);const obj=JSON.parse(sessionStorage.getItem(key)||'{}');keys.forEach((k,i)=>obj[k]=values[i]);sessionStorage.setItem(key,JSON.stringify(obj))}},
 advertisement:{on,isInterstitialSupported:true,interstitialState:null,showInterstitial:id=>{calls.push(['ad',id]);sdk.advertisement.interstitialState='opened';emit('interstitial','opened');emit('pause',true);emit('audio',false)}},
 analytics:{send:(...args)=>calls.push(['analytics',...args])}};
 window.__hostPause=v=>emit('pause',v);window.__hostAudio=v=>emit('audio',v);
 window.__adDone=(v='closed')=>{sdk.advertisement.interstitialState=v;emit('interstitial',v);emit('pause',false);emit('audio',true)};
})();
