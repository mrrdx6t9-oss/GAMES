from browser_helpers import *
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=browser(p)
    # Checkpoint selection is supplied through the test Bridge's save, not a
    # gameplay bypass. Every captured hoop/score is earned through real input.
    for name,w,h,dpr,touch,index in [('landscape',1280,720,1.5,False,1),('portrait',360,640,3,True,2),('square',800,800,1,False,4)]:
        ctx,pg,errors=load(b,w,h,touch,dpr=dpr)
        pg.evaluate("""i=>sessionStorage.setItem('kite-current-test-only',JSON.stringify({kite_current_progress: JSON.stringify({completed:Array.from({length:6},(_,x)=>x<i?{medals:3,score:2600}:null)})}))""",index)
        pg.reload();pg.wait_for_function("window.__calls.some(x=>x[0]==='message'&&x[1]==='game_ready')")
        r=pg.evaluate("""async i=>{const m=await import('./model.mjs');const r=m.buildRoute(i);return r.gates.map(g=>({time:g.time,y:m.center(g,g.options[0],g.time),gold:g.options.length>1?m.center(g,g.options[1],g.time):null}))}""",index)
        aim(pg,r[0]['y'],touch,True);wait_ring(pg,1)
        aim(pg,r[1]['y'],touch);wait_ring(pg,2)
        assert pg.locator('#pass-count').inner_text().startswith('2 /')
        aim(pg,r[2]['gold'] if r[2]['gold'] is not None else r[2]['y'],touch)
        pg.wait_for_timeout(1300)
        out=ROOT/'promo'/f'play-{name}.png';pg.screenshot(path=str(out))
        assert not errors,errors
        with Image.open(out) as im:print(f'{name}: actual route {index+1} with 2 passed hoops; {im.size[0]}x{im.size[1]}',flush=True)
        ctx.close()
    b.close()
