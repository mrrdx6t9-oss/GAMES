import {VERSION} from './model.mjs';
const round=n=>Math.round(n*100)/100;
export class ProgressTelemetry{
 constructor(sdk){this.sdk=sdk;this.frame=[];this.active=0;this.last=0;this.start=0}
 send(name,data){try{this.sdk?.analytics?.send(name,data)}catch(e){console.warn('Bridge analytics unavailable',e)}}
 tick(now,visibleActive){
  if(!visibleActive){this.last=0;return}
  if(!this.last){this.last=now;if(!this.start)this.start=now;return}
  const dt=now-this.last;this.last=now;if(dt<=0)return;
  this.frame.push(dt);this.active+=dt;
  if(this.active<30000)return;
  const sorted=this.frame.slice().sort((a,b)=>a-b),q=p=>sorted[Math.min(sorted.length-1,Math.floor((sorted.length-1)*p))];
  const over=t=>sorted.filter(x=>x>t).length;
  this.send('performance_sample',{game_version:VERSION,target_fps:60,window_ms:round(now-this.start),active_ms:round(this.active),frame_count:sorted.length,fps_avg:round(sorted.length*1000/this.active),fps_p10:round(1000/q(.9)),frame_time_p50_ms:round(q(.5)),frame_time_p95_ms:round(q(.95)),frame_time_p99_ms:round(q(.99)),frame_time_max_ms:round(sorted.at(-1)),frames_over_50ms:over(50),frames_over_100ms:over(100),frames_over_250ms:over(250),frames_over_500ms:over(500),frames_over_1000ms:over(1000)});
  this.frame=[];this.active=0;this.start=now
 }
 resetGap(){this.last=0}
}
