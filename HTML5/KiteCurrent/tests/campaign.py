from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=browser(p);ctx,pg,errors=load(b,1280,800)
    route_data=pg.evaluate("""async()=>{const m=await import('./model.mjs');return Array.from({length:6},(_,i)=>{const r=m.buildRoute(i);return {duration:r.duration,goal:r.goal,gates:r.gates.map(g=>({time:g.time,y:m.center(g,g.options[0],g.time)}))}})}""")
    active_total=0
    for i,r in enumerate(route_data):
        assert f'{i+1:02d}' in pg.locator('#route-index').inner_text()
        t=time.monotonic();aim(pg,r['gates'][0]['y'],launch=True)
        for j,g in enumerate(r['gates']):
            if j>0:aim(pg,g['y'])
            wait_ring(pg,j+1)
        pg.locator('#result-layer').wait_for(state='visible',timeout=8000)
        duration=time.monotonic()-t;active_total+=duration
        hits=pg.locator('#result-hits').inner_text();score=pg.locator('#result-score').inner_text()
        assert hits=='15 / 15',(i,hits)
        assert duration>=r['duration']-.8,(duration,r['duration'])
        print(f'Route {i+1}: all 15 hoops, score {score}, wall {duration:.2f}s (model {r["duration"]:.2f}s)',flush=True)
        if i<5:
            pg.locator('#result-next').click()
            pg.locator('#pause-layer').wait_for(state='visible')
            assert pg.locator('#pause-title').inner_text()=='Between routes'
            assert pg.evaluate("window.__calls.filter(x=>x[0]==='ad').length")==i+1
            pg.wait_for_timeout(180)
            pg.evaluate(f"__adDone('{['closed','failed'][i%2]}')")
            pg.wait_for_function("(i)=>document.querySelector('#route-index').textContent.includes('0'+i+' /')",arg=i+2)
    assert 'Crown' in pg.locator('#result-title').inner_text()
    calls=pg.evaluate('window.__calls')
    perf=[x[2] for x in calls if x[0]=='analytics' and x[1]=='performance_sample']
    assert len(perf)>=10 and all(29000<=q['active_ms']<=32000 and q['game_version']=='0.9.1' and q['frame_count']>0 for q in perf)
    assert len([x for x in calls if x[0]=='analytics' and x[1]=='progression_completed'])==6
    assert len([x for x in calls if x[0]=='analytics' and x[1]=='tutorial_completed'])==1
    print(f'Campaign actual browser wall flight time {active_total:.2f}s; {len(perf)} performance samples; average sample FPS {sum(q["fps_avg"] for q in perf)/len(perf):.1f}; minimum sample FPS {min(q["fps_avg"] for q in perf):.1f}',flush=True)
    pg.reload();pg.locator('#result-layer').wait_for(state='visible');assert 'Crown' in pg.locator('#result-title').inner_text()
    pg.locator('#result-next').click();assert pg.locator('#route-index').text_content()=='Route 01 / 06'
    assert pg.locator('#start-note').is_visible();assert not errors,errors
    print('Full route campaign, close/fail ad transitions, completed checkpoint reload, fresh relay restart, bounded telemetry PASS',flush=True)
    b.close()
