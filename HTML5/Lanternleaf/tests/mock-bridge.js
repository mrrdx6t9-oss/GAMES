// Only used by browser tests, never shipped in dist.
(() => {
 const handlers={},calls=window.__calls=[], key='lanternleaf-mock-data';
 const events={AUDIO_STATE_CHANGED:'audio',PAUSE_STATE_CHANGED:'pause',INTERSTITIAL_STATE_CHANGED:'interstitial'};
 const emit=(e,v)=>{for(const f of handlers[e]||[])f(v)};
 const on=(e,f)=>(handlers[e]??=[]).push(f);
 const sdk=window.bridge={
 gameVersion:'',EVENT_NAME:events,initialize:async()=>{calls.push(['init',sdk.gameVersion]);await new Promise(r=>setTimeout(r,50))},
 setGameLoadingProgress:p=>calls.push(['loading',p]),
 platform:{language:'en',isAudioEnabled:true,on,sendMessage:(...a)=>calls.push(['message',...a])},
 device:{type:matchMedia('(pointer:coarse)').matches?'mobile':'desktop'},
 storage:{get:async(keys)=>{calls.push(['get',keys]);let data=JSON.parse(sessionStorage.getItem(key)||'{}');return keys.map(k=>data[k]??null)},set:async(keys,values)=>{calls.push(['set',keys,values]);let data=JSON.parse(sessionStorage.getItem(key)||'{}');keys.forEach((k,i)=>data[k]=values[i]);sessionStorage.setItem(key,JSON.stringify(data))}},
 advertisement:{on,isInterstitialSupported:true,interstitialState:null,showInterstitial:()=>{calls.push(['ad']);sdk.advertisement.interstitialState='opened';emit('interstitial','opened');emit('pause',true);emit('audio',false)}},
 analytics:{send:(...a)=>calls.push(['analytics',...a])}
 };
 window.__hostPause=v=>emit('pause',v);
 window.__hostAudio=v=>emit('audio',v);
 window.__adDone=(state='closed')=>{sdk.advertisement.interstitialState=state;emit('interstitial',state);emit('pause',false);emit('audio',true)};
})();
