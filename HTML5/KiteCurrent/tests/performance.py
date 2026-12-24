from browser_helpers import *
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=browser(p)
    for w,h,touch,dpr in [(360,640,True,3),(1920,1080,False,2)]:
        ctx,pg,errors=load(b,w,h,touch,dpr=dpr)
        check_layout(pg,w,h)
        gates=pg.evaluate("""async()=>{const m=await import('./model.mjs');return m.buildRoute(0).gates.map(g=>m.center(g,g.options[0],g.time))}""")
        for i in range(9):
            aim(pg,gates[i],touch,i==0);wait_ring(pg,i+1)
        pg.wait_for_function("window.__calls.some(x=>x[0]==='analytics'&&x[1]==='performance_sample')",timeout=5000)
        sample=pg.evaluate("window.__calls.find(x=>x[0]==='analytics'&&x[1]==='performance_sample')[2]")
        required={'target_fps','window_ms','active_ms','frame_count','fps_avg','fps_p10','frame_time_p50_ms','frame_time_p95_ms','frame_time_p99_ms','frame_time_max_ms','frames_over_50ms','frames_over_100ms','frames_over_250ms','frames_over_500ms','frames_over_1000ms','game_version'}
        assert required<=sample.keys() and 29000<=sample['active_ms']<=32000 and sample['game_version']=='0.9.1'
        assert pg.locator('#pass-count').inner_text().startswith('9 /')
        backing=pg.evaluate("document.querySelector('#sky').width*document.querySelector('#sky').height")
        assert not errors,errors
        print(f'{w}x{h} DPR {dpr}: 9 real hoops; {backing} backing pixels; 30s visible gameplay sample avg FPS {sample["fps_avg"]}, p10 FPS {sample["fps_p10"]}, p95 frame {sample["frame_time_p95_ms"]}ms, frames >100ms {sample["frames_over_100ms"]}',flush=True)
        ctx.close()
    b.close()
