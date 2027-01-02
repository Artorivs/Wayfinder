# 问津 · Wayfinder 1.2.1

## [进入应用 Open the app](https://artorivs.github.io/Wayfinder/)

遇到法律问题，下一步应当如何处理？请用自己的话描述发生的事情，点击“分析”，即可查看处理步骤。无需安装、登录或设置模型，所填内容不会上传。

例如：“警察突然要我出示身份证，我不给，他们要拉我去警局。我该怎么办？”

涉及范围：警察查验与拘留、罚款、扣押与拆除、办理证照、机关不作为、信息公开、征地拆迁、土地权属、劳动、消费、交通事故、家庭暴力、诈骗、借款与合同、房屋与邻里、婚姻与继承、人身伤害与名誉、法院诉讼与执行。

本工具仅供教学，不构成法律意见，适用于中国大陆。请使用虚构材料。

离线使用：请下载 [Wayfinder.html](Wayfinder.html)，并使用浏览器打开。

说明书：[PDF](docs/Wayfinder-Guide.pdf) · [Word](docs/Wayfinder-Guide.docx)　课堂：[四分钟演示](docs/Demonstration.md)

---

The rest of this page is for reviewers and developers.

## 课堂评阅

“更多”里的“推演对照”可比较三份方案，并练习复议审理和起诉期限。“English”可单独练习七类行政争议的问答，法条为中文。[源码仓库二维码](docs/Repository-QR.png) 指向本公开仓库，无需登录。

## Start with one case

Type what happened in ordinary words and press 分析. A small classifier bundled with the page suggests up to a few of 18 matters, and the page shows general steps for the one that fits. The seven administrative matters also lead to detailed questions.

For example, a vendor says officers took some goods. Choose 财物被扣押、查封或拆除. If the vendor also received a fine, press ＋ 添加其他决定 and answer whether it is another decision, the same one, or unclear. Each decision is evaluated independently. An unclear one is kept but its result is withheld. Dates and records are under 期限与材料.

The questions ask only what a person can see or remember. Legal categories and articles appear after 查看依据 and in the printout.

The steps are general information and reach no conclusion on a case. The rule check covers selected aspects of seven topics. It cannot establish general admissibility, jurisdiction, historical law or all special procedures. It never submits an application. The case-linked reference date is limited to the ordinary first reconsideration application for supported penalties. Do not rely on it to defer action.

### The built-in classifier

train.mjs fits a multinomial logistic regression on single characters and neighbouring pairs from training/phrases.txt, and writes training/model.json. It needs no key, download or network. After editing the phrases, run `node train.mjs`. It prints the result on training/check.txt, which is never used for training. All sentences are invented, so these figures do not measure performance on real accounts. The classifier only picks which guide to show. It writes no text and reaches no legal conclusion.

## Local setup

The included HTML is ready to use. To rebuild from the repository root with Node 24 (22.18 or later also works), run the following commands.

```sh
npm ci
npm run check
npm test
npm run build
sha256sum -c SHA256SUMS
```

On macOS, use `shasum -a 256 -c SHA256SUMS`. The checksum compares with this checkout. It is not a signed release. Regenerate it only after reviewing an intentional build change.

### Optional document tools

Basic UTF-8 text import works directly from the HTML. To extract PDFs and images locally, install Python 3, Poppler tools and Tesseract with Simplified Chinese language data. Confirm `pdftotext`, `pdftoppm`, and `tesseract --list-langs` work and the list includes `chi_sim`. Start `python3 helper.py` from this directory. Open [the local app](http://127.0.0.1:8765/) and use 更多, 保存案卷. Stop the process with Ctrl+C. Keep these parsers updated and use only trusted samples. The helper binds to loopback and uses temporary files. No external extraction service is required.

### Optional AI

AI 追问 accepts a full OpenAI-compatible chat completions URL using HTTPS or HTTP loopback. Specify a regular model and optionally a second model for complex passages. No provider is required or pre-authorised. Browser cross-origin permissions may prevent direct calls. Do not disable browser security. Use only synthetic examples and disposable credentials. Verify the visible destination and preview before sending. A model response cannot set an answer, source or date.

## Engineering and review

- [Architecture, rule boundaries and data dictionary](docs/Architecture.md)
- [Test results and limitations](docs/Verification.md)
- [Privacy and release checks](SECURITY.md)
- [Project context for other models](docs/Wayfinder-Handoff.md)
- [Glossary](GLOSSARY.md) and [decision records](docs/adr)
- [Abstract Lean specification](verification/Screening.lean)

For browser checks, install Python Playwright, install Chromium via `python -m playwright install chromium`, then run `python check.py` and `python integration.py`. To also run automated accessibility checks, set WF_AUDIT=1 for integration.py after npm ci. Set CHROMIUM_PATH if using a specific executable. For optional document tests, start the helper, set WF_OUTPUT to a temporary directory, run check.py and then integration.py with WF_HELPER=1 using the same output directory. Use synthetic data throughout.

The repository is public and source-available under a [non-commercial licence](LICENSE.md). Original documentation and examples use CC BY-NC 4.0. [Third-party notices](THIRD-PARTY.txt) apply to bundled runtime dependencies. The live page is a static copy for teaching. No regulatory clearance is implied.

## Installation and maintenance

For an installable build run the loopback helper above and use the browser install command where available. GitHub Pages serves the main branch at https://artorivs.github.io/Wayfinder/, where index.html opens Wayfinder.html. The app also needs sw.js, manifest.webmanifest, icon192.png and icon512.png beside it. Python extraction works only through the local helper. Bump the worker cache version for each build. The repository QR links to the source page, whose first link opens the app.

Run python browsers.py with Playwright Chromium, Firefox and WebKit installed. With the helper active, python install_test.py exercises the cached shell and checks the local allowlist. The CI workflow performs these checks without provider keys or publishing permissions.

See [release history](CHANGELOG.md) and the [review record](docs/Verification.md) for the exact boundaries of this release.
