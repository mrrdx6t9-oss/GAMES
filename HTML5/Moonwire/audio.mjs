const FILES=['music','dispatch','secured','complete','ui','miss'];
export class MoonAudio{
 constructor(){this.clips={};this.s={allowed:true,muted:false,paused:true,activated:false,musicPaused:true};for(const k of FILES){let a=new Audio('./assets/audio/'+k+'.mp3');a.preload='auto';a.loop=k==='music';a.volume=k==='music'?.29:.68;this.clips[k]=a}}
 sync(patch){Object.assign(this.s,patch);let s=this.s;for(const [k,a] of Object.entries(this.clips)){let off=!s.allowed||s.muted||s.paused||!s.activated||(k==='music'&&s.musicPaused);a.muted=off;if(off){a.pause();if(k!=='music')a.currentTime=0}else if(k==='music'&&a.paused)a.play().catch(()=>{})}}
 play(k){let s=this.s,a=this.clips[k];if(a&&s.allowed&&!s.muted&&!s.paused&&s.activated){a.currentTime=0;a.play().catch(()=>{})}}
}
