"""Check simultaneous steering and boost, resizing, and pause with touch input."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),
                                 args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('https://**',lambda route:route.abort())
    page.goto('http://127.0.0.1:8123/standalone/')
    page.tap('[data-act=start]')
    page.wait_for_function('parseInt(document.querySelector("#speed").textContent) > 50')
    target = page.context.new_cdp_session(page)
    def control(name,n):
        rect = page.locator('[data-pad='+name+']').bounding_box()
        return dict(id=n,x=rect['x']+rect['width']/2,y=rect['y']+rect['height']/2)
    target.send('Input.dispatchTouchEvent', dict(type='touchStart',touchPoints=[control('right',0),control('boost',1)]))
    page.wait_for_function("document.querySelectorAll('.pressed').length === 2")
    page.wait_for_timeout(450)
    assert page.locator('#fuel').evaluate('el=>parseFloat(el.style.width)') < 100
    target.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    page.wait_for_function("document.querySelectorAll('.pressed').length === 0")
    page.tap('[data-act=pause]')
    time = page.locator('#timer').text_content()
    page.set_viewport_size(dict(width=390,height=844))
    page.wait_for_timeout(750)
    assert page.locator('#timer').text_content() == time
    page.tap('[data-act=resume]')
    page.wait_for_timeout(450)
    assert page.locator('#timer').text_content() != time
    assert not errors,errors
    print('PASS simultaneous touch, release, portrait rotation during pause and resume')
    browser.close()
