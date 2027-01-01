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
        page.keyboard.press('Tab')
        assert page.locator(':focus').count()==1
        button('＋ 行政处罚').click()
        button('当场作出').click()
        button('保留对照').click()
        button('事后作出').click()
        button('保留对照').click()
        button('比较整案').click()
        assert page.locator('.cases section').count()==2
        page.get_by_label('复议决定书送达日').fill('2026-09-16')
        page.get_by_label('已核实起算事件').check()
        check('2026-10-08')
        if name=='chromium' and os.getenv('WF_OUTPUT'):
            page.screenshot(path=Path(os.environ['WF_OUTPUT'])/'lab.png',full_page=True)
        page.get_by_label('程序情形').select_option('direct')
        assert '2026-10-08' not in page.locator('body').inner_text()
        button('English').click()
        button('On the spot').focus()
        page.keyboard.press('Enter')
        check('Apply for administrative reconsideration first')
        button('案件分析').click()
        page.get_by_label('案件描述').fill('第一行\n证据记载某日收到通知')
        button('路径与日期').click()
        page.get_by_label('原文摘录').fill('收到通知')
        button('保存记录').click()
        check('匹配案情第 2 行')
        page.set_viewport_size({'width':360,'height':810})
        for tab in ['推演对照','English','路径与日期','案件分析']:
            button(tab).click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),tab
        assert not errors,errors
        print(name,browser.version,'passed', flush=True)
        browser.close()
