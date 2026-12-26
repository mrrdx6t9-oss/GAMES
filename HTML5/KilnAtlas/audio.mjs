// No audio files included in this WIP. Add original compressed Sound plugin
// outputs to the authorized asset manifest before actual audio/qualification QA.
const FILES=Object.freeze({});
export class WorkshopAudio{
 constructor(){this.clips={};this.state={allowed:true,muted:false,paused:true,activated:false};
  for(const [key,path] of Object.entries(FILES)){const a=new Audio(path);a.loop=key==='music';a.preload='auto';a.volume=key==='music'?.3:.65;this.clips[key]=a;}
 }
 get available(){return ['music','turn','match','finish','ui'].every(k=>this.clips[k])}
 sync(patch){Object.assign(this.state,patch);const s=this.state,off=!s.allowed||s.muted||s.paused||!s.activated;
  for(const [k,a] of Object.entries(this.clips)){a.muted=off;if(off)a.pause();else if(k==='music'&&a.paused)a.play().catch(()=>{})}
 }
 play(k){const s=this.state,a=this.clips[k];if(a&&s.allowed&&!s.muted&&!s.paused&&s.activated){a.currentTime=0;a.play().catch(()=>{})}}
}
