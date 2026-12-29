// Original pre-rendered MIDI arrangements, licensed sampled instruments, compressed MP3.
const FILES=Object.fromEntries(['music','turn','match','finish','ui'].map(k=>[k,'assets/audio/'+k+'.mp3']));
export class WorkshopAudio{
 constructor(){this.clips={};this.state={allowed:true,muted:false,paused:true,musicPaused:true,activated:false};
  for(const [key,path] of Object.entries(FILES)){const a=new Audio(path);a.loop=key==='music';a.preload='auto';a.volume=key==='music'?.24:.62;this.clips[key]=a;}
 }
 get available(){return ['music','turn','match','finish','ui'].every(k=>this.clips[k])}
 sync(patch){Object.assign(this.state,patch);const s=this.state,off=!s.allowed||s.muted||s.paused||!s.activated;
  for(const [k,a] of Object.entries(this.clips)){const silent=off||k==='music'&&s.musicPaused;a.muted=silent;if(silent){a.pause();if(k!=='music')a.currentTime=0}else if(k==='music'&&a.paused)a.play().catch(()=>{})}
 }
 stopEffects(){for(const [k,a] of Object.entries(this.clips))if(k!=='music'){a.pause();a.currentTime=0}}
 play(k){const s=this.state,a=this.clips[k];if(a&&s.allowed&&!s.muted&&!s.paused&&s.activated){a.currentTime=0;a.play().catch(()=>{})}}
}
