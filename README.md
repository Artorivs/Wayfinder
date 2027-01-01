# 问津 · Wayfinder 1.0.0

**问津于法，循理而行。** 面向中国大陆行政争议的教学工具。支持复议前置初筛、候选定性、关联证据、程序路径和部分普通处罚的复议申请期限估算。

[离线程序](Wayfinder.html) · [图文说明 PDF](docs/Wayfinder-Guide.pdf) · [可编辑说明 Word](docs/Wayfinder-Guide.docx) · [课堂演示](docs/Demonstration.md)

下载或解压后，直接用浏览器打开 Wayfinder.html。选择“现场执法”试用。请仅用虚构材料。网页预览器可能禁止脚本，请下载文件后打开。核心问答无须安装依赖、注册或联网。外部原文链接和自选外部模型需要网络。

## 课堂评阅

“推演对照”可保留三份假设案卷，分别练习复议审理和起诉期限。选择“English”可单独练习七类问答。主案卷及法源为中文。评阅人可直接解压提交包运行。[源码仓库二维码](docs/Repository-QR.png) 指向本公开仓库，扫码即可查看和下载，无需登录。

## Start with one case

A vendor says officers took some goods. Add one candidate act, record two possible classifications and withhold the finding until the facts are resolved. If the vendor also received a separate fine, press ＋ 行政处罚 and answer whether it is another act, another reading of the same act, or not yet known. Each act is evaluated independently. Link shared records in 路径与日期. The interface distinguishes reported facts, alternative classifications, user answers and disputed evidence.

The rule check covers selected aspects of seven topics. It cannot establish general admissibility, jurisdiction, historical law or all special procedures. It never submits an application. The case-linked reference date is limited to the ordinary first reconsideration application for supported penalties. Do not rely on it to defer action.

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

Basic UTF-8 text import works directly from the HTML. To extract PDFs and images locally, install Python 3, Poppler tools and Tesseract with Simplified Chinese language data. Confirm `pdftotext`, `pdftoppm`, and `tesseract --list-langs` work and the list includes `chi_sim`. Start `python3 helper.py` from this directory. Open [the local app](http://127.0.0.1:8765/) and use 案卷与文书. Stop the process with Ctrl+C. Keep these parsers updated and use only trusted samples. The helper binds to loopback and uses temporary files. No external extraction service is required.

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

The repository is public and source-available under a [non-commercial licence](LICENSE.md). Original documentation and examples use CC BY-NC 4.0. [Third-party notices](THIRD-PARTY.txt) apply to bundled runtime dependencies. No hosted deployment or regulatory clearance is implied.


## Installation and maintenance

For an installable build run the loopback helper above and use the browser install command where available. A static host would need a dedicated HTTPS directory with Wayfinder.html, sw.js, manifest.webmanifest, icon192.png and icon512.png. Use Wayfinder.html as the entry point. Do not publish the Python extractor. Bump the worker cache version for each build. The repository QR links to the public source, not to a hosted app.

Run python browsers.py with Playwright Chromium, Firefox and WebKit installed. With the helper active, python install_test.py exercises the cached shell and checks the local allowlist. The CI workflow performs these checks without provider keys or publishing permissions.

See [release history](CHANGELOG.md) and the [review record](docs/Verification.md) for the exact boundaries of this release.
