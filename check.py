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
        click('＋ 添加其他决定')
        p.locator('.picker').get_by_role('button',name=topic,exact=True).click()
        if relation:click(relation)
    yes,no,unknown='应先申请行政复议','一般无须先行复议','信息尚不完整'
    fine,seized,licence,asked,info='罚款或其他处罚','财物被扣押、查封或拆除','办理证照','申请后机关未予办理','申请公开政府信息'
    # One question on the first screen, and few controls around it.
    assert p.locator('.picker button').count()==18
    assert p.locator('header button:visible').count()==4
    assert len(p.locator('body').inner_text())<430
    assert '先申请行政复议' not in p.locator('body').inner_text()
    screen('home')
    # Free text leads to practical steps, with the matching parts open.
    story=p.get_by_label('事情经过')
    story.fill('警察突然要我出示身份证，我不给，他们要拉我去警局。我该怎么办？')
    click('分析')
    steps=p.locator('.steps')
    assert steps.locator('h2').inner_text()=='警察查验、带离或拘留'
    assert steps.locator('details[open] > summary').all_text_contents()==['被要求出示身份证','被要求或强行带往公安机关']
    assert '居民身份证法' not in steps.inner_text()
    screen('steps')
    # The printout carries the sources, never the account itself.
    p.emulate_media(media='print')
    assert not story.is_visible() and steps.is_visible()
    assert '居民身份证法' in steps.inner_text()
    p.emulate_media(media='screen')
    click('查看依据')
    assert '居民身份证法' in steps.inner_text()
    click('收起依据')
    # The same account carries over to the page on time limits.
    dates=lambda:click('期限与材料')
    dates()
    assert p.locator('.found, .picker').get_by_role('button',pressed=True).inner_text()=='警察查验、带离或拘留'
    assert '48 小时' in p.locator('.report dl').first.inner_text()
    assert '治安管理处罚法' not in p.locator('.report').inner_text()
    screen('limits')
    click('情况核对')
    click('选择其他情形')
    assert steps.count()==0
    # So does every example.
    for name,kind in [('查验身份证','警察查验、带离或拘留'),('拖欠工资','工资、辞退或工伤'),('现场执法',seized),('转账被骗','遭遇诈骗')]:
        click(name)
        dates()
        assert p.locator('.report h2').inner_text()==kind
        assert p.locator('.report dd').count()>0
        click('情况核对')
    # Typing alone is enough, without pressing the button first.
    story.fill('公司拖欠我三个月工资，一直说没有钱。')
    dates()
    assert '申请劳动仲裁' in p.locator('.report').inner_text()
    click('选择其他情形')
    assert p.locator('.picker button').count()==18
    click(fine)
    click('回答问题，核对处理途径')
    results(unknown)
    dates()
    p.get_by_label('是否已申请复议或提起诉讼').wait_for()
    click('重新开始')
    story.fill('晚饭吃什么')
    dates()
    p.get_by_text('未能根据所填内容识别').wait_for()
    click('情况核对')
    click('工资、辞退或工伤')
    assert steps.locator('details[open]').count()==0
    # Editing the text withdraws an analysis of the old wording.
    story.fill('今天天气怎么样')
    assert steps.count()==0
    click('分析')
    p.get_by_text('未能识别').wait_for()
    click('现场执法')
    assert p.locator('.found button').all_text_contents()==[seized,fine]
    results()
    click('回答问题，核对处理途径')
    results(unknown)
    click('不能确定')
    results(unknown)
    click('扣押、查封或冻结')
    results(no)
    another(fine,None)
    ask=p.get_by_role('group',name='另一项决定或行为')
    assert ask.get_by_role('button').all_text_contents()==['是，另一项','否，同一项','暂时无法判断']
    ask.screenshot(path=out/'ask.png')
    click('取消')
    assert ask.count()==0
    another(fine,'否，同一项')
    assert p.locator('.result').count()==1
    results('请先确定所属情形')
    click('排除“'+fine+'”')
    results(no)
    another(fine,'暂时无法判断')
    results(no,'尚未确定是否为另一项决定')
    p.get_by_text('事实不明或材料矛盾').click()
    click('删除本项')
    results(no)
    another(fine,'是，另一项')
    click('是，当场作出决定')
    results(no,yes)
    screen('pair')
    another(fine,None)
    assert p.get_by_role('button',name='否，同一项').count()==0
    click('是，另一项')
    click('否，事后作出决定')
    results(no,yes,no)
    click('重新开始')
    click(licence)
    click('一直未予答复')
    # Three recorded answers share this wording and appear once.
    assert p.get_by_role('button',name='已过',exact=True).count()==1
    click('已过')
    results(yes)
    click('未过')
    results('办理期限尚未届满')
    click('明确不予批准')
    results(no)
    click('一直未予答复')
    results(unknown)
    click('已过')
    assert '行政复议法实施条例' not in p.locator('.report').inner_text()
    click('查看依据')
    assert '行政复议法实施条例' in p.locator('.report').inner_text()
    screen('detail')
    p.locator('details.compare summary').click()
    results(yes)
    assert '明确不予批准' in p.locator('details.compare').inner_text()
    p.get_by_text('填写事情经过').click()
    p.get_by_label('事情经过').fill('PRIVATE_NOTES')
    p.pdf(path=out/'report.pdf',format='A4')
    click('更多')
    click('法律依据')
    p.get_by_role('searchbox').fill('第30条')
    assert p.locator('article section').count()>0
    screen('index')
    click('情况核对')
    results(yes)
    click('重新开始')
    click(asked)
    click('保护人身权、财产权等合法权益')
    for label in ['明确表示不予受理','明确拒绝','仅办理了一部分']:
        click(label)
        results(no)
    click('尚未提出申请')
    results('应先提出申请')
    click('重新开始')
    click(info)
    click('不予公开，或仅部分公开')
    click('涉及保密、隐私、安全，或属于内部文件')
    results(yes)
    click('答复称该信息不存在')
    results(no)
    click('一直未予答复')
    results(unknown)
    for width in (320,375,768,900,1280):
        p.set_viewport_size({'width':width,'height':810})
        p.emulate_media(color_scheme='dark')
        assert p.evaluate('document.body.scrollWidth')<=width
    assert p.evaluate('getComputedStyle(document.documentElement).colorScheme')=='light dark'
    assert not errors,errors
    browser.close()
    print('Offline UI checks passed')
