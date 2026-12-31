from browser_helpers import *
aim=os.environ.get('MOONWIRE_AIM','edge')
with sync_playwright() as pw:
 b=browser(pw);c,pg,errors,t=load(b,960,640,audio=True);active=0;hits=0
 def actual_lock(first=False):
  count=int(pg.locator('#progress').inner_text().split('/')[0])
  for attempt in range(4):
   if not first or attempt:
    # Wait via animation-frame sampling; click through desktop keyboard without
    # locator stability waits that could miss a narrow, transient timing band.
    predicate="!!document.querySelector('.channel.chosen.perfect-band')" if aim=='precision' else "!!document.querySelector('.channel.chosen.onband')"
    pg.wait_for_function(predicate,timeout=30000,polling='raf')
    if aim=='precision':pg.wait_for_timeout(90)
   key=str(int(pg.locator('.channel.chosen').get_attribute('data-channel'))+1)
   pg.keyboard.press(key)
   if int(pg.locator('#progress').inner_text().split('/')[0])==count+1:return
   first=False
  raise AssertionError('Keyboard lock retry budget exceeded')
 for i in range(6):
  start=time.monotonic()
  actual_lock(first=True);hits+=1
  for j in range(14):
   if j==5 and i in (1,3,5):
    wrong=pg.locator('.channel:not(.chosen)').first;wrong.click();assert pg.locator('#readout').get_attribute('data-kind')=='miss'
   actual_lock();hits+=1
  pg.locator('#overlay').wait_for(state='visible');assert pg.locator('#panel-label').inner_text()=='STATION LINKED'
  dt=time.monotonic()-start;active+=dt
  print(f'Station {i+1}: 15 signals, score {pg.locator("#score").inner_text()}, active {dt:.2f}s',flush=True)
  pg.locator('#panel-primary').click();assert pg.locator('#panel-primary').is_disabled()
  assert pg.evaluate("__calls.filter(x=>x[0]==='ad').length")==i+1
  assert pg.evaluate('__media.every(a=>a.paused&&a.muted)')
  pg.wait_for_timeout(120);pg.evaluate(f"__adDone('{['closed','failed'][i%2]}')")
  if i<5:pg.wait_for_function('(i)=>document.querySelector("#station-index").textContent.includes(String(i).padStart(2,"0"))',arg=i+2)
  else:assert pg.locator('#panel-label').inner_text()=='RELAY COMPLETE'
 calls=pg.evaluate('window.__calls');samples=[x[2] for x in calls if x[0]=='analytics' and x[1]=='performance_sample']
 for name,n in [('progression_started',6),('progression_completed',6),('tutorial_completed',1),('campaign_completed',1)]:assert len([x for x in calls if x[0]=='analytics' and x[1]==name])==n,(name,calls)
 assert calls[0]==['init','1.0.0'];assert len([x for x in calls if x[0]=='message' and x[1]=='game_ready'])==1
 assert len(samples)>=max(1,int(active//30)-2) and all(x['frame_count']>0 and 29000<=x['active_ms']<=32000 and x['game_version']=='1.0.0' for x in samples),len(samples)
 print(f'Mock samples {len(samples)}; mean FPS {sum(x["fps_avg"] for x in samples)/len(samples):.1f}; minimum window average {min(x["fps_avg"] for x in samples):.1f}',flush=True)
 pg.wait_for_function("__calls.filter(x=>x[0]==='set'&&x[1][0]==='moonwire_progress').length>=6")
 pg.reload();pg.wait_for_function("__calls.some(x=>x[0]==='message'&&x[1]=='game_ready')");assert pg.locator('#panel-label').inner_text()=='RELAY COMPLETE'
 pg.locator('#panel-primary').click();assert 'STATION 01' in pg.locator('#station-index').inner_text();assert pg.locator('#progress').inner_text()=='0 / 15';assert not errors,errors;b.close()
 print(f'Complete actual input campaign ({aim} aim): {hits}/90 locks, {active:.2f}s active windows, three deliberate misses recovered, SDK close/fail, checkpoint/reload/restart and mock bounded telemetry PASS.',flush=True)
