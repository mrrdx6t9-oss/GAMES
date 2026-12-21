from playwright.sync_api import sync_playwright
import base64,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e,flush=True))
 p.goto('http://127.0.0.1:8123/art/bake.html')
 p.wait_for_function('!!window.framesOut',timeout=100000)
 for i,data in enumerate(p.evaluate('window.framesOut')):
  assert data.startswith('data:image/webp')
  open('public/gt%d.webp'%i,'wb').write(base64.b64decode(data.split(',')[1]))
 b.close()
