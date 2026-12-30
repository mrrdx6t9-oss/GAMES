from browser_helpers import *
DELAY=float(os.environ.get('THINK_SECONDS','5.4'))
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors,t=load(b,1280,800,audio=True);active=0;turns=0;dispatches=0
 for i in range(6):
  p=plan(pg,i);assert p['success'],p
  start=time.monotonic()
  for j,a in enumerate(p['actions']):
   if j:pg.wait_for_timeout(int(DELAY*1000))
   move(pg,a);turns+=1;dispatches+=not a.get('wait',False)
  pg.locator('#overlay').wait_for(state='visible');assert pg.locator('#panel-label').inner_text()=='SHIFT SECURED';assert str(p['score']) in pg.locator('#result-stats').inner_text()
  dt=time.monotonic()-start;active+=dt
  print(f'Shift {i+1}: {len(p["actions"])} decisions, {p["complete"]} secured, fuel {p["fuel"]}, score {p["score"]}, active {dt:.2f}s',flush=True)
  if i<5:
   pg.locator('#panel-primary').click();assert pg.locator('#panel-primary').is_disabled()
   assert pg.evaluate("__calls.filter(x=>x[0]==='ad').length")==i+1
   assert pg.evaluate('__media.every(a=>a.paused&&a.muted)')
   pg.wait_for_timeout(120);pg.evaluate(f"__adDone('{['closed','failed'][i%2]}')")
   pg.wait_for_function('(i)=>document.querySelector("#shift-index").textContent.includes(String(i).padStart(2,"0"))',arg=i+2)
 calls=pg.evaluate('window.__calls');samples=[x[2] for x in calls if x[0]=='analytics' and x[1]=='performance_sample']
 for name,n in [('progression_started',6),('progression_completed',6),('tutorial_completed',1),('campaign_completed',1)]:assert len([x for x in calls if x[0]=='analytics' and x[1]==name])==n,(name,calls)
 assert calls[0]==['init','1.0.0'];assert len([x for x in calls if x[0]=='message' and x[1]=='game_ready'])==1
 if DELAY>1:
  assert len(samples)>=max(1,int(active//30)-2) and all(x['frame_count']>0 and 29000<=x['active_ms']<=32000 and x['game_version']=='1.0.0' for x in samples),len(samples)
  print(f'Samples (mock) {len(samples)}; mean FPS {sum(x["fps_avg"] for x in samples)/len(samples):.1f}; min avg {min(x["fps_avg"] for x in samples):.1f}',flush=True)
 pg.wait_for_function("__calls.filter(x=>x[0]==='set'&&x[1][0]==='tern_quay_progress').length>=6")
 pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#panel-label').inner_text()=='HARBOUR MASTER'
 pg.locator('#panel-primary').click();assert pg.locator('#shift-index').inner_text()=='SHIFT 01 / 06';assert pg.locator('#fuel').inner_text()=='25'
 assert not errors,errors
 print(f'Full campaign: {turns} decisions ({dispatches} dispatches), {active:.2f}s active puzzle windows excluding ads/results, all six shifts, checkpoint/reload/restart, bounded mock telemetry and ad close/fail PASS.',flush=True)
 b.close()
