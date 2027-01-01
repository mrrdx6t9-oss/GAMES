from browser_helpers import *
with sync_playwright() as p:
 b=browser(p);c,pg,errs,_=load(b,960,540,audio=True)
 calls=lambda:pg.evaluate('window.__calls')
 assert calls()[0]==['init','1.0.0'];assert [x[1] for x in calls() if x[0]=='loading']==[10,35,85,100]
 assert len([x for x in calls() if x[0]=='get'])==1;assert len([x for x in calls() if x[:2]==['message','game_ready']])==1
 click(pg,'.type[data-letter="E"]');pg.wait_for_function("window.__media[0].currentTime>0.05")
 assert pg.locator('.slot.filled').inner_text()=='E'
 click(pg,'#undo');assert pg.locator('.slot.filled').count()==0
 click(pg,'#hint');assert pg.locator('.slot.filled').inner_text()=='E'
 click(pg,'#pause');assert pg.locator('#overlay').is_visible();assert pg.evaluate('window.__media.every(a=>a.paused)')
 click(pg,'#primary');assert pg.locator('.slot.filled').inner_text()=='E'
 pg.evaluate('window.__hostPause(true)');assert pg.locator('#host-status').is_visible();assert pg.locator('#field').evaluate('(n)=>n.inert');assert pg.evaluate('window.__media.every(a=>a.paused)')
 pg.evaluate('window.__hostPause(false)');pg.evaluate('window.__hostAudio(false)');assert pg.evaluate('window.__media.every(a=>a.muted && a.paused)')
 pg.evaluate('window.__hostAudio(true)');click(pg,'#sound');assert pg.evaluate('window.__media.every(a=>a.muted && a.paused)')
 click(pg,'#sound');click(pg,'#pause');click(pg,'#secondary');assert pg.locator('.slot.filled').count()==0;assert pg.locator('#clue').inner_text().startswith('A green fruit')
 # Wrong full answer is recoverable.
 for l in 'RAE':click(pg,f'.type[data-letter="{l}"]:not(:disabled) >> nth=0')
 click(pg,'#check');assert 'Not quite' in pg.locator('#feedback').inner_text()
 for _ in range(3):click(pg,'#hint')
 click(pg,'#check');assert 'PEAR printed' in pg.locator('#feedback').inner_text()
 for word in WORDS[0][1:]:solve(pg,word,keyboard=True)
 next_edition(pg,0);assert pg.locator('#issue-title').inner_text()=='The Garden Ledger'
 pg.wait_for_function("window.__calls.some(x=>x[0]==='set' && JSON.parse(x[2][0]).next===1)")
 pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')");assert pg.locator('#issue-title').inner_text()=='The Garden Ledger'
 for word in WORDS[1]:solve(pg,word,keyboard=True)
 click(pg,'#primary');assert pg.locator('#host-status').is_visible();assert pg.evaluate('window.__media.every(a=>a.paused && a.muted)')
 pg.evaluate("window.__adDone('failed')");assert pg.locator('#issue-title').inner_text()=='The Harbor Post'
 assert not errs,errs;print('PASS SDK version before init, exact loading/ready signals, batched get, actual audio playback, user/host audio & pause, hint/undo/wrong recovery, restart, checkpoint reload, ad failed resume; no page errors',flush=True)
 c.close()
 c,pg,errs,_=load(b,960,540,mock=False)
 solve(pg,'PEAR',keyboard=True);assert 'PEAR printed' in pg.locator('#feedback').inner_text();assert not errs
 print('PASS bundled real Bridge standalone init + first word (external requests blocked; not production host)',flush=True);c.close();b.close()
