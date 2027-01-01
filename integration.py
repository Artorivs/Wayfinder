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
    btn('＋ 行政处罚')
    btn('当场作出')
    btn('路径与日期')
    label('记录类别').select_option(label='决定作出')
    label('日期（不明').fill('2026-08-02')
    label('来源或简述').fill('示例 · 现场处罚决定')
    btn('保存记录')
    check('示例 · 现场处罚决定')
    shot('network')
    btn('救济路径')
    label('同一行为的程序状态').select_option(label='尚未受理')
    shot('route')
    for kind in ['PNG','SVG']:
        with p.expect_download() as dl:
            btn('导出 '+kind)
        assert dl.value.path().stat().st_size>800
    btn('程序时间轴')
    label('起算情形').select_option(label='当场作出')
    label('已核实复议权利').check()
    check('2026-10-08')
    shot('time')
    btn('案件分析')
    p.pdf(path=out/'timeline.pdf',format='A4')
    label('同一行为的其他解释').select_option('force')
    check('存在多种定性')
    assert p.locator('.result').count()==1
    label('核对后采用的定性').select_option('0')
    label('陈述或材料有冲突').check()
    check('材料有冲突')
    shot('conflict')
    label('陈述或材料有冲突').uncheck()
    btn('案卷与文书')
    label('案卷密码').fill('example only password')
    with p.expect_download() as download:
        btn('下载加密案卷')
    path=Path(temp)/'test.wfc'
    download.value.save_as(path)
    btn('清空')
    btn('案卷与文书')
    label('案卷密码').fill('example only password')
    label('打开本版案卷').set_input_files(path)
    p.get_by_text('当场作出',exact=True).first.wait_for()
    btn('路径与日期')
    check('示例 · 现场处罚决定')
    btn('教学练习')
    btn('还需确认作出时间')
    check('答对 1')
    shot('learn')
    for tab in ['案件分析','法条索引','路径与日期','教学练习','案卷与文书','AI 追问','推演对照','English']:
        btn(tab)
        for width in [360,1200]:
            p.set_viewport_size({'width':width,'height':900})
            assert p.evaluate('document.body.scrollWidth')<=width,tab
        if os.getenv('WF_AUDIT'):
            for scheme in ['light','dark']:
                p.emulate_media(color_scheme=scheme)
                audit()
    if os.getenv('WF_HELPER'):
        p.context.set_offline(False)
        p.goto('http://127.0.0.1:8765/')
        btn('案卷与文书')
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
