from browser_helpers import *
DELAY=float(os.environ.get('THINK_SECONDS','5.6'))
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors=load(b,1280,800);active=0
 for i in range(6):
  o=order(pg,i);assert board(pg)==o['board']
  start=None
  for j,m in enumerate(o['path']):
   if j==0:start=time.monotonic()
   else:pg.wait_for_timeout(int(DELAY*1000))
   make_move(pg,m)
  pg.locator('#result-layer').wait_for(state='visible');assert board(pg)==o['target']
  dt=time.monotonic()-start;active+=dt
  print(f'Commission {i+1}: {len(o["path"])} valid quarter-turns, exact blueprint restored. Active puzzle wall {dt:.2f}s.',flush=True)
  if i<5:
   pg.locator('#next').click();pg.locator('#pause-layer').wait_for(state='visible')
   assert pg.locator('#turn-right').is_disabled()
   assert pg.evaluate("window.__calls.filter(x=>x[0]==='ad').length")==i+1
   pg.wait_for_timeout(180);pg.evaluate(f"__adDone('{['closed','failed'][i%2]}')")
   pg.wait_for_function('(i)=>document.querySelector("#order-index").textContent.includes(String(i).padStart(2,"0"))',arg=i+2)
 calls=pg.evaluate('window.__calls')
 perf=[x[2] for x in calls if x[0]=='analytics' and x[1]=='performance_sample']
 assert len([x for x in calls if x[0]=='analytics' and x[1]=='progression_started'])==6
 assert len([x for x in calls if x[0]=='analytics' and x[1]=='progression_completed'])==6
 assert len([x for x in calls if x[0]=='analytics' and x[1]=='tutorial_completed'])==1
 assert len([x for x in calls if x[0]=='analytics' and x[1]=='atlas_completed'])==1
 if DELAY>1:
  assert len(perf)>=max(1,int(active//30)-1) and all(x['frame_count']>0 and 29000<=x['active_ms']<=32000 and x['game_version']=='0.9.0' for x in perf),len(perf)
  print(f'Active-visible performance samples (mock): {len(perf)}, average FPS {sum(x["fps_avg"] for x in perf)/len(perf):.1f}; min avg {min(x["fps_avg"] for x in perf):.1f}',flush=True)
 pg.wait_for_function("window.__calls.filter(x=>x[0]==='set'&&x[1][0]==='kiln_atlas_progress').length>=6")
 pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#result-layer').is_visible();assert 'Atlas' in pg.locator('#result-title').inner_text()
 pg.locator('#next').click();assert pg.locator('#order-index').text_content()=='COMMISSION 01 / 06';assert board(pg)==order(pg,0)['board']
 assert not errors,errors
 print(f'Full 6-commission real-input campaign: {active:.2f}s across active order windows excluding ads/results; all restored, pause/ad closed&failed, save/reload/restart, bounded telemetry PASS.',flush=True)
 b.close()
