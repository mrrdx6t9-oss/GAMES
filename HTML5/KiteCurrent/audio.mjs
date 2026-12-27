// Pre-rendered original sampled-instrument music and cues. No runtime synthesis.
const FILES=Object.fromEntries(['music','pass','gold','miss','complete','ui'].map(k=>[k,`assets/audio/${k}.mp3`]));
export class AudioState{
 constructor(allowed,muted){this.allowed=allowed;this.muted=muted;this.paused=true;this.musicPaused=true;this.effectsPaused=true;this.activated=false;this.clips={};
  for(const [key,src] of Object.entries(FILES)){const a=new Audio(src);a.preload='auto';a.loop=key==='music';a.volume=key==='music'?.30:.64;this.clips[key]=a}
 }
 get available(){return Object.keys(this.clips).length===6}
 sync({allowed=this.allowed,muted=this.muted,paused=this.paused,musicPaused=this.musicPaused,effectsPaused=this.effectsPaused,activated=this.activated}={}){
  Object.assign(this,{allowed,muted,paused,musicPaused,effectsPaused,activated});
  const off=!allowed||muted||paused||!activated;
  for(const [key,a] of Object.entries(this.clips)){
   const silent=off||(key==='music'?musicPaused:key!=='ui'&&effectsPaused);
   a.muted=silent;if(silent){a.pause();if(key!=='music')try{a.currentTime=0}catch{}}else if(key==='music'&&a.paused)a.play().catch(()=>{});
  }
 }
 play(key){const a=this.clips[key];if(a&&this.allowed&&!this.muted&&!this.paused&&this.activated&&(key==='ui'||!this.effectsPaused)){a.currentTime=0;a.play().catch(()=>{})}}
}
