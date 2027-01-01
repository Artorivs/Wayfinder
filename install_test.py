"""Start helper.py first. Verify the offline fallback and cache allowlist."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page=browser.new_page()
    warnings=[]
    page.on('dialog',lambda d:(warnings.append(d.type),d.accept()))
    page.goto("http://127.0.0.1:8765/")
    page.wait_for_function("navigator.serviceWorker.controller!==null",timeout=12000)
    urls=page.evaluate("async()=> (await (await caches.open((await caches.keys())[0])).keys()).map(r=>new URL(r.url).pathname)")
    assert set(urls)=={'/Wayfinder.html','/icon512.png','/icon192.png','/manifest.webmanifest'},urls
    assert page.request.get("http://127.0.0.1:8765/README.md").status==404
    assert page.request.post("http://127.0.0.1:8765/extract",data="test").status==403
    page.get_by_text('无法判断时').click()
    page.get_by_label('事情经过').fill("synthetic text")
    page.get_by_role('button',name='罚款或其他处罚',exact=True).click()
    page.context.set_offline(True)
    page.reload()
    assert warnings==['beforeunload'],warnings
    page.get_by_text('无法判断时').click()
    assert page.get_by_label('事情经过').input_value()==''
    page.get_by_role('button',name='现场执法',exact=True).click()
    assert '罚款决定书' in page.get_by_label('事情经过').input_value()
    print('Offline shell, allowlist, helper and empty case on reload passed')
    browser.close()
