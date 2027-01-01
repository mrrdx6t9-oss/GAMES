from browser_helpers import *
import urllib.request
url=os.environ['QA_URL'] # Request a fresh agent QA Tool link for every run.
with sync_playwright() as pw:
 b=browser(pw);c=b.new_context(viewport={'width':1280,'height':800})
 try:
  sensors=urllib.request.urlopen('https://developer.playgama.com/qa-tool/sensors.js',timeout=8).read().decode()
  c.add_init_script(sensors); print('Fresh sensor script loaded',flush=True)
 except Exception as e:print('Audio sensor unavailable:',str(e),flush=True)
 pg=c.new_page()
 try:
  pg.goto(url,wait_until='domcontentloaded',timeout=25000)
  print('Loaded QA Tool',pg.title(),pg.locator('body').inner_text(timeout=5000)[:500],flush=True)
  pg.wait_for_function('!!window.playgamaCertification',timeout=5000)
  print(pg.evaluate('window.playgamaCertification.getState()'),flush=True)
  print('QA Tool is reachable; checks not completed by this diagnostic.',flush=True)
 except Exception as e:print('Local official QA Tool unavailable:',str(e).splitlines()[0],flush=True)
 b.close()
