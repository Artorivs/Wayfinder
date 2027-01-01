"""Exercise the same synthetic case across three engines, without external requests."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for name in ['chromium', 'firefox', 'webkit']:
        browser = getattr(pw,name).launch(executable_path=os.getenv('CHROMIUM_PATH') if name=='chromium' else None)
        page = browser.new_page(viewport={'width':1200,'height':900},device_scale_factor=2 if os.getenv('WF_OUTPUT') else 1)
        page.route('http**',lambda route:route.abort())
        page.set_default_timeout(6500)
        errors = []
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(Path('Wayfinder.html').resolve().as_uri())
        def button(s):
            return page.get_by_role('button',name=s,exact=True)
        def check(s):
            assert s in page.locator('body').inner_text(),s
        # A key pressed before the window itself has focus is lost. WebKit gains it late at times.
        page.wait_for_function('document.hasFocus()')
        page.keyboard.press('Tab')
        page.wait_for_function('document.activeElement?.matches("button")')
        button('罚款或其他处罚').click()
        button('是，当场作出决定').click()
        button('更多').click()
        button('推演对照').click()
        button('保存当前方案').click()
        button('情况核对').click()
        button('否，事后作出决定').click()
        button('推演对照').click()
        button('保存当前方案').click()
        assert page.locator('.cases section').count()==2
        page.get_by_label('收到复议决定书的日期').fill('2026-09-16')
        page.get_by_label('日期无争议').check()
        check('2026-10-08')
        if name=='chromium' and os.getenv('WF_OUTPUT'):
            page.screenshot(path=Path(os.environ['WF_OUTPUT'])/'lab.png',full_page=True)
        page.get_by_label('请选择情形').select_option('direct')
        assert '2026-10-08' not in page.locator('body').inner_text()
        button('English').click()
        button('Yes, decided on the spot').focus()
        page.keyboard.press('Enter')
        check('Apply for administrative reconsideration (行政复议) first')
        button('情况核对').click()
        page.get_by_text('填写事情经过').click()
        page.get_by_label('事情经过').fill('第一行\n证据记载某日收到通知')
        button('期限与材料').click()
        button('材料').click()
        page.get_by_text('摘录原文').click()
        page.get_by_label('原文摘录').fill('收到通知')
        button('保存').click()
        check('对应事情经过第 2 行')
        page.set_viewport_size({'width':360,'height':810})
        for tab in ['推演对照','English','期限与材料','情况核对']:
            button(tab).click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),tab
        assert not errors,errors
        print(name,browser.version,'passed', flush=True)
        browser.close()
