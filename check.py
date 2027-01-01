"""Offline smoke tests. Set WF_OUTPUT to keep the illustrations and print sample."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp, sync_playwright() as pw:
    out=Path(os.getenv('WF_OUTPUT',tmp))
    out.mkdir(exist_ok=True,parents=True)
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    # Illustrations are read at print size, so keep them sharp.
    p=browser.new_page(viewport={'width':1200,'height':960},offline=True,device_scale_factor=2 if os.getenv('WF_OUTPUT') else 1)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    p.on('dialog',lambda d:d.accept())
    p.goto(Path('Wayfinder.html').resolve().as_uri())
    p.set_default_timeout(3000)
    def click(label):
        p.get_by_role('button',name=label,exact=True).click()
    def screen(name):
        p.screenshot(path=out/(name+'.png'),full_page=True)
    def results(*labels):
        assert p.locator('.result > h3').all_text_contents()==list(labels)
    yes,no,unknown='应先申请行政复议','所查前置条件未满足','事实不足'
    click('现场执法')
    assert '行政强制' in p.locator('.input .cue').inner_text()
    results()
    screen('home')
    click('＋ 行政强制')
    click('暂不确定')
    results(unknown)
    click('查封、扣押或冻结')
    click('＋ 行政处罚')
    results(no)
    ask=p.get_by_role('group',name='是什么关系')
    assert ask.get_by_role('button').all_text_contents()==['另一项独立行为','同一行为的另一种解释','还不能确定','取消']
    ask.screenshot(path=out/'ask.png')
    click('取消')
    assert ask.count()==0
    click('＋ 行政处罚')
    click('同一行为的另一种解释')
    assert p.locator('.result').count()==1
    assert '存在多种定性' in p.locator('.result > h3').inner_text()
    click('移除“行政处罚”定性')
    results(no)
    click('＋ 行政处罚')
    click('还不能确定')
    assert '行为是否独立尚未确认' in p.locator('.result > h3').last.inner_text()
    click('移除此行为')
    results(no)
    click('＋ 行政处罚')
    click('另一项独立行为')
    click('当场作出')
    results(no,yes)
    screen('pair')
    click('＋ 行政处罚')
    assert p.get_by_role('button',name='同一行为的另一种解释').count()==0
    click('另一项独立行为')
    click('事后作出')
    results(no,yes,no)
    click('移除此行为')
    results(no,yes)
    click('清空')
    click('申请许可')
    click('＋ 行政许可')
    click('未收到答复')
    click('受理后逾期未答复')
    results(yes)
    click('明确拒绝许可')
    results(no)
    click('未收到答复')
    results(unknown)
    click('受理后逾期未答复')
    click('显示推理')
    screen('detail')
    p.locator('details.compare summary').click()
    results(yes)
    assert '明确拒绝许可' in p.locator('details.compare').inner_text()
    p.locator('textarea').fill('PRIVATE_NOTES')
    p.pdf(path=out/'report.pdf',format='A4')
    click('法条索引')
    p.get_by_role('searchbox').fill('第30条')
    assert p.locator('article section').count()>0
    screen('index')
    click('案件分析')
    results(yes)
    click('清空')
    click('＋ 申请履职')
    click('保护合法权益')
    for label in ['明确不予受理','明示拒绝履行','只履行了一部分']:
        click(label)
        results(no)
    click('清空')
    click('＋ 信息公开')
    click('全部或部分不予公开')
    click('属于第14至16条')
    results(yes)
    click('经检索不存在')
    results(no)
    click('还没有答复')
    results(unknown)
    for width in (320,375,768,900,1280):
        p.set_viewport_size({'width':width,'height':810})
        p.emulate_media(color_scheme='dark')
        assert p.evaluate('document.body.scrollWidth')<=width
    assert p.evaluate('getComputedStyle(document.documentElement).colorScheme')=='light dark'
    assert not errors,errors
    browser.close()
    print('Offline UI checks passed')
