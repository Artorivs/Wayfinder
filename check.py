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
    p=browser.new_page(viewport={'width':1200,'height':900},offline=True,device_scale_factor=2 if os.getenv('WF_OUTPUT') else 1)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    p.on('dialog',lambda d:d.accept())
    p.set_default_timeout(3000)
    # The site root must lead straight to the app.
    p.goto(Path('index.html').resolve().as_uri())
    p.wait_for_url('**/Wayfinder.html')
    def click(label):
        p.get_by_role('button',name=label,exact=True).click()
    def screen(name):
        p.screenshot(path=out/(name+'.png'),full_page=True)
    def results(*labels):
        assert p.locator('.result > h3').all_text_contents()==list(labels),p.locator('.result > h3').all_text_contents()
    def another(topic,relation):
        click('＋ 还有别的决定')
        p.locator('.picker').get_by_role('button',name=topic,exact=True).click()
        if relation:click(relation)
    yes,no,unknown='要先申请行政复议','一般不用先复议','还缺信息'
    fine,seized,licence,asked,info='罚款或其他处罚','东西被扣、被封或被拆','办证办照','申请了，机关不办','申请公开政府信息'
    # One question on the first screen, and few controls around it.
    assert p.locator('.picker button').count()==7
    assert p.locator('header button:visible').count()==4
    assert len(p.locator('body').inner_text())<330
    screen('home')
    p.get_by_text('不知道选哪个').click()
    click('现场执法')
    assert seized in p.locator('details [role=status]').inner_text()
    results()
    click(seized)
    results(unknown)
    click('不确定')
    results(unknown)
    click('扣押、查封或冻结')
    results(no)
    another(fine,None)
    ask=p.get_by_role('group',name='另一个决定或做法')
    assert ask.get_by_role('button').all_text_contents()==['是，另一个','不是，同一个','说不清']
    ask.screenshot(path=out/'ask.png')
    click('取消')
    assert ask.count()==0
    another(fine,'不是，同一个')
    assert p.locator('.result').count()==1
    results('先确定是哪一种情况')
    click('不是“'+fine+'”')
    results(no)
    another(fine,'说不清')
    results(no,'还没确定是不是另一个决定')
    p.get_by_text('说不清，或材料有矛盾').click()
    click('删除这一项')
    results(no)
    another(fine,'是，另一个')
    click('是，当场开的决定书')
    results(no,yes)
    screen('pair')
    another(fine,None)
    assert p.get_by_role('button',name='不是，同一个').count()==0
    click('是，另一个')
    click('不是，过后才决定')
    results(no,yes,no)
    click('重新开始')
    click(licence)
    click('一直没答复')
    # Three recorded answers share this wording and appear once.
    assert p.get_by_role('button',name='过了',exact=True).count()==1
    click('过了')
    results(yes)
    click('还没过')
    results('先等期限过完')
    click('明确不批准')
    results(no)
    click('一直没答复')
    results(unknown)
    click('过了')
    assert '行政复议法实施条例' not in p.locator('.report').inner_text()
    click('看依据')
    assert '行政复议法实施条例' in p.locator('.report').inner_text()
    screen('detail')
    p.locator('details.compare summary').click()
    results(yes)
    assert '明确不批准' in p.locator('details.compare').inner_text()
    p.get_by_text('记下经过').click()
    p.get_by_label('事情经过').fill('PRIVATE_NOTES')
    p.pdf(path=out/'report.pdf',format='A4')
    click('更多')
    click('法条')
    p.get_by_role('searchbox').fill('第30条')
    assert p.locator('article section').count()>0
    screen('index')
    click('问一问')
    results(yes)
    click('重新开始')
    click(asked)
    click('保护人身、财产等权益')
    for label in ['明确说不受理','明确拒绝','只办了一部分']:
        click(label)
        results(no)
    click('还没申请过')
    results('先提交申请')
    click('重新开始')
    click(info)
    click('不公开，或只公开一部分')
    click('保密、隐私、安全，或属于内部文件')
    results(yes)
    click('说没有这份信息')
    results(no)
    click('一直没答复')
    results(unknown)
    for width in (320,375,768,900,1280):
        p.set_viewport_size({'width':width,'height':810})
        p.emulate_media(color_scheme='dark')
        assert p.evaluate('document.body.scrollWidth')<=width
    assert p.evaluate('getComputedStyle(document.documentElement).colorScheme')=='light dark'
    assert not errors,errors
    browser.close()
    print('Offline UI checks passed')
