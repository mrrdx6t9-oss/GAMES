from browser_helpers import *
with sync_playwright() as p:
 b=browser(p);c,pg,errs,ready=load(b,960,540,audio=True)
 duration=0
 for e,words in enumerate(WORDS):
  for i,word in enumerate(words):
   t=time.monotonic();solve(pg,word,paced=True,keyboard=True);duration+=time.monotonic()-t
   assert ('edition restored' if i==5 else 'printed') in pg.locator('#feedback').inner_text().lower(),(e,i,pg.locator('#feedback').inner_text())
  assert pg.locator('#panel-title').inner_text()
  print(f'Completed edition {e+1}: {duration:.2f}s accumulated controlled visible interaction windows',flush=True)
  next_edition(pg,e,fail=e==3)
 assert pg.locator('#panel-title').inner_text()=='Hot off the press'
 calls=pg.evaluate('window.__calls')
 events=[x for x in calls if x[0]=='analytics']
 perf=[x for x in events if x[1]=='performance_sample']
 assert len([x for x in events if x[1]=='progression_started'])==6
 assert len([x for x in events if x[1]=='progression_completed'])==6
 assert len([x for x in events if x[1]=='tutorial_completed'])==1
 assert len([x for x in events if x[1]=='campaign_completed'])==1
 assert len([x for x in calls if x[0]=='ad'])==3
 assert 300<=duration<=420,(duration,perf)
 assert len(perf)>=10 and all(30000<=x[2]['active_ms']<31000 for x in perf),perf
 assert not errs,errs
 print(f'PASS 36/36 keyboard clues, 6 clean editions, controlled active windows {duration:.2f}s, {len(perf)} bounded performance samples, 3 natural mocked breaks incl fail, no page errors',flush=True)
 click(pg,'#primary');assert pg.locator('#clue').inner_text().startswith('A green fruit');solve(pg,'PEAR',keyboard=True);assert 'PEAR printed' in pg.locator('#feedback').inner_text()
 print('PASS instant replay after campaign',flush=True);c.close();b.close()
