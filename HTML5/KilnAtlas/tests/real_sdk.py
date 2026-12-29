from browser_helpers import *
with sync_playwright() as pw:
 b=browser(pw);c,pg,errs=load(b,1280,800,mock=False)
 # gameVersion is a setter-only API; verify assignment precedes initialize in the packaged HTML.
 html=(ROOT/'dist/index.html').read_text();assert html.index("bridge.gameVersion='1.0.0'")<html.index('bridge.initialize()')
 assert pg.evaluate("bridge.version")=='2.5.3';o=order(pg,0);make_move(pg,o['path'][0]);assert pg.locator('#moves').inner_text()=='1';assert board(pg)!=o['board'];assert not errs,errs
 print('Unmodified local Bridge SDK 2.5.3 startup and first real turn with all non-local requests denied PASS. Build version assignment checked before initialization.')
 b.close()
