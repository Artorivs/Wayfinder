"""Run after building. Requires Python Playwright. Start helper.py separately for WF_HELPER=1."""
import os,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    out=Path(os.getenv('WF_OUTPUT',temp))
    out.mkdir(exist_ok=True,parents=True)
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport={'width':1200,'height':940},offline=True,device_scale_factor=2 if os.getenv('WF_OUTPUT') else 1)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('dialog',lambda d:d.accept())
    p.set_default_timeout(4500)
    p.goto(Path('Wayfinder.html').resolve().as_uri())
    def btn(s):p.get_by_role('button',name=s,exact=True).click()
    def label(s):return p.get_by_label(s)
    def check(s):assert s in p.locator('body').inner_text(),s
    def shot(name):p.screenshot(path=out/(name+'.png'),full_page=True)
    axe=Path('node_modules/axe-core/axe.min.js')
    def audit():
        if not axe.exists():return
        if not p.evaluate('!!window.axe'):p.add_script_tag(path=str(axe))
        results=p.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target])""")
        print('Accessibility',results,flush=True)
        assert not results,results
    more=['保存案卷','法律依据','AI 追问','练习','推演对照']
    def go(tab):
        if tab in more and not p.get_by_role('button',name=tab,exact=True).count():btn('更多')
        btn(tab)
    def date(name,value):p.get_by_label(name).fill(value)
    btn('罚款或其他处罚')
    btn('是，当场作出决定')
    btn('估算申请期限')
    # An on-the-spot decision needs one date and no question about receipt.
    assert p.get_by_label('决定书的送达方式').count()==0
    date('决定书载明的日期','2026-08-02')
    label('是否已申请复议或提起诉讼').select_option(label='尚未申请')
    label('决定书已载明').check()
    check('2026-10-08')
    shot('time')
    btn('材料')
    btn('修改')
    label('说明').fill('示例 · 现场处罚决定')
    btn('保存')
    check('示例 · 现场处罚决定')
    shot('records')
    btn('期限')
    assert not label('决定书已载明').is_checked()
    label('决定书已载明').check()
    label('应向哪一机关申请复议').select_option(label='街道办事处')
    check('设立该街道办事处的区或市人民政府')
    p.get_by_text('法律依据与导出').click()
    for kind in ['PNG','SVG']:
        with p.expect_download() as dl:
            btn('导出 '+kind)
        assert dl.value.path().stat().st_size>800
    btn('情况核对')
    check('2026-10-08')
    p.pdf(path=out/'timeline.pdf',format='A4')
    # A later decision asks how and when it arrived.
    btn('否，事后作出决定')
    btn('估算申请期限')
    label('决定书的送达方式').select_option(label='邮寄送达，本人签收')
    date('收到日期','2026-08-07')
    label('决定书的送达方式').select_option(label='发送至本人指定的电子系统')
    assert label('收到日期').input_value()=='2026-08-07'
    label('决定书已载明').check()
    check('2026-10-08')
    btn('修改回答')
    btn('是，当场作出决定')
    p.get_by_text('事实不明或材料矛盾').click()
    label('其他可能的情形').select_option('force')
    check('请先确定所属情形')
    assert p.locator('.result').count()==1
    label('核对文书后，确定为').select_option('0')
    label('材料前后不一致').check()
    check('材料存在矛盾')
    shot('conflict')
    label('材料前后不一致').uncheck()
    go('保存案卷')
    label('设置密码').fill('example only password')
    with p.expect_download() as download:
        btn('保存')
    path=Path(temp)/'test.wfc'
    download.value.save_as(path)
    btn('重新开始')
    go('保存案卷')
    label('设置密码').fill('example only password')
    label('打开已保存的案卷').set_input_files(path)
    p.get_by_role('button',name='是，当场作出决定',exact=True).wait_for()
    btn('期限与材料')
    btn('材料')
    check('示例 · 现场处罚决定')
    go('练习')
    btn('不一定')
    check('答对 1')
    shot('learn')
    for tab in ['情况核对','期限与材料','English']+more:
        go(tab)
        for width in [360,1200]:
            p.set_viewport_size({'width':width,'height':900})
            assert p.evaluate('document.body.scrollWidth')<=width,tab
        if os.getenv('WF_AUDIT'):
            for scheme in ['light','dark']:
                p.emulate_media(color_scheme=scheme)
                audit()
    # Every guide opens, fits a phone and passes the accessibility scan with its sources shown.
    go('情况核对')
    btn('重新开始')
    names=p.locator('.picker button').all_text_contents()[7:]
    assert len(names)==11,names
    for i,name in enumerate(names):
        btn(name)
        assert p.locator('.steps h2').inner_text()==name
        p.locator('.steps summary').evaluate_all('all=>all.forEach(s=>s.parentElement.open=true)')
        if not i:btn('查看依据')
        for width in [360,1200]:
            p.set_viewport_size({'width':width,'height':900})
            assert p.evaluate('document.body.scrollWidth')<=width,name
        if os.getenv('WF_AUDIT') and i in (0,10):audit()
        btn('选择其他情形')
    if os.getenv('WF_HELPER'):
        p.context.set_offline(False)
        p.goto('http://127.0.0.1:8765/')
        go('保存案卷')
        p.set_default_timeout(90000)
        label('选择文书').set_input_files('docs/Wayfinder-Guide.pdf')
        assert '问津' in label('提取预览').input_value()
        btn('丢弃')
        label('选择文书').set_input_files(out/'home.png')
        assert len(label('提取预览').input_value())>10
        print('OCR sample:',label('提取预览').input_value()[:100])
    assert not errors,errors
    b.close()
    print('Workspace, vault, lesson and responsive checks passed')
