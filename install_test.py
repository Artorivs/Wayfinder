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
    page.get_by_label('事情经过').fill("synthetic text")
    page.get_by_role('button',name='罚款或其他处罚',exact=True).click()
    page.context.set_offline(True)
    page.reload()
    assert warnings==['beforeunload'],warnings
    assert page.get_by_label('事情经过').input_value()==''
    page.get_by_role('button',name='现场执法',exact=True).click()
    assert '罚款决定书' in page.get_by_label('事情经过').input_value()
    print('Offline shell, allowlist, helper and empty case on reload passed')
    browser.close()

# A published update must reach both a page that is already open and one opened afterwards,
# although the host allows copies to be reused for ten minutes.
import json,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
class Host(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','max-age=600')
        super().end_headers()
    def log_message(self,*args):pass
current=json.loads(Path('package.json').read_text())['version']
def publish(folder,version,time):
    for name in ['index.html','Wayfinder.html','sw.js','manifest.webmanifest','icon192.png','icon512.png']:
        Path(folder,name).write_bytes(Path(name).read_bytes().replace(current.encode(),version.encode()))
        # The server compares whole seconds, so give each release its own time.
        os.utime(Path(folder,name),(time,time))
with TemporaryDirectory() as folder, sync_playwright() as pw:
    publish(folder,'0.0.1',1_700_000_000)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Host,directory=folder))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    root=f'http://127.0.0.1:{server.server_port}/'
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    context=browser.new_context()
    def visit():
        tab=context.new_page()
        tab.set_default_timeout(8000)
        tab.on('dialog',lambda d:d.accept())
        tab.goto(root)
        tab.wait_for_url('**/Wayfinder.html')
        return tab
    shown=lambda tab,version:'v'+version in tab.locator('footer').inner_text()
    first=visit()
    first.wait_for_function('navigator.serviceWorker.controller!==null')
    assert shown(first,'0.0.1')
    publish(folder,current,1_700_000_060)
    second=visit()
    assert shown(second,current),'An old copy was reused'
    first.get_by_text('已发布新版本').wait_for()
    first.get_by_role('button',name='刷新',exact=True).click()
    first.wait_for_function("v=>document.querySelector('footer')?.innerText.includes('v'+v)",arg=current)
    # Neither page is offered an update it already has.
    second.wait_for_timeout(800)
    for tab in [first,second]:assert tab.get_by_text('已发布新版本').count()==0
    browser.close()
    server.shutdown()
    print('An update reaches open and newly opened pages')
