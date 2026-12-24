// Integration shell; no audio is synthesized or bundled in this WIP.
// Add authorized, compressed Sound-plugin output under assets/audio, then
// set FILES (e.g. music, pass, gold, miss, complete, ui) before launch QA.
const FILES={};
export class AudioState{
 constructor(allowed,muted){this.allowed=allowed;this.muted=muted;this.paused=true;this.activated=false;this.clips={};
  for(const [key,src] of Object.entries(FILES)){const a=new Audio(src);a.preload='auto';a.loop=key==='music';a.volume=key==='music'?.28:.62;this.clips[key]=a}
 }
 get available(){return !!this.clips.music&&!!this.clips.pass}
 sync({allowed=this.allowed,muted=this.muted,paused=this.paused,activated=this.activated}={}){
  Object.assign(this,{allowed,muted,paused,activated});
  const off=!allowed||muted||paused||!activated;
  for(const [key,a] of Object.entries(this.clips)){a.muted=off;if(off)a.pause();else if(key==='music')a.play().catch(()=>{});}
 }
 play(key){const a=this.clips[key];if(a&&this.allowed&&!this.muted&&!this.paused&&this.activated){a.currentTime=0;a.play().catch(()=>{})}}
}
