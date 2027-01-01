"""Temporary diagnostic: when does WebKit lose the first Tab press?"""
from pathlib import Path
from playwright.sync_api import sync_playwright
active = '[document.hasFocus(), document.activeElement?.tagName, document.readyState]'
with sync_playwright() as pw:
    for i in range(40):
        b = pw.webkit.launch()
        p = b.new_page(viewport={'width':1200,'height':900})
        p.route('http**', lambda r: r.abort())
        p.goto(Path('Wayfinder.html').resolve().as_uri())
        late = i % 2
        if late: p.wait_for_function('document.hasFocus()', timeout=3000)
        log = [late, p.evaluate(active)] if late else [late]
        for _ in range(3):
            p.keyboard.press('Tab'); p.wait_for_timeout(300)
            log.append(p.evaluate(active))
            if log[-1][1] == 'BUTTON': break
        print('DIAG', log, flush=True)
        b.close()
raise SystemExit('diagnostic only')
