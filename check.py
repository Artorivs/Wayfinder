from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1160,'height':990},offline=True)
 p.goto(Path('Wayfinder.html').resolve().as_uri())
 p.set_default_timeout(2000)
 def click(x):p.get_by_text(x,exact=True).last.click()
 def check(x):assert x in p.locator('body').inner_text()
 click('载入示例案件')
 p.screenshot(path='../a.png',full_page=True)
 click('行政处罚')
 click('暂不确定');check('事实不足')
 click('当场作出');check('应先申请行政复议')
 click('事后作出');check('本项未触发')
 click('政府信息公开');click('是，依据上述条文');click('展开情景对照')
 p.screenshot(path='../b.png',full_page=True)
 click('申请履职');click('已申请，属于上述范围');click('是');check('申请履职　/　应先申请行政复议')
 p.locator('textarea').fill('城管拿走了我的东西');check('等待确认事实');check('扣押')
 p.set_viewport_size({'width':360,'height':800})
 assert p.evaluate('document.body.scrollWidth')<=360
 b.close()
