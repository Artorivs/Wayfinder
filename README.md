# 问津 · Wayfinder 0.3.0

**问津于法，循理而行。** 仅供中国大陆行政争议教学与复议前置初筛。

下载 [Wayfinder.html](Wayfinder.html) 后用浏览器打开。点击“现场执法”，分别添加行政强制和行政处罚。前者选“查封、扣押或冻结”，后者选“当场作出”，对照两项行为的前置判断。点击“显示推理”查阅法条，或展开“改变一个事实，比较结果”。请使用虚构材料。

[使用说明与截图 · PDF](docs/Wayfinder-Guide.pdf) · [可编辑版 · Word](docs/Wayfinder-Guide.docx)

## Run offline

Download the raw HTML file and open it in a browser. It contains React, the decision graph and styles. Only optional statutory links need network access. There is no login, telemetry, saved case history, model call or deadline calculator. This prototype does not determine admissibility, jurisdiction, historical law or every special procedure.

## What changed

This release combines the rule-engine and adaptive interview milestones. Seven entry points share 11 questions and 25 terminal findings. Users can assess several acts independently, even in the same category. A narrative only suggests topics. Selecting answers controls the assessment. Editing the narrative never silently replaces answers. Revisit each affected act after edits.

- [rules.ts](rules.ts) contains the prompts, typed citations, topic matchers and outcomes. [sources.json](sources.json) links to official texts and records effective dates. The baseline covers the selected rules as of 1 January 2027, with no historical version selection.
- [engine.ts](engine.ts) follows question edges until a missing answer or finding. A change discards downstream answers in that act only. Hypotheticals run on a separate copy. An explicit unknown never becomes a negative finding.
- [app.tsx](app.tsx) renders the interview, searchable source index, optional path trace and print report. Free text is omitted from reports. Structured answers can still be sensitive.
- [Verification notes](docs/Verification.md) cover reproducibility, test scope and outstanding risks.

## Development

Use Node.js 24 and npm. Run from the repository root.

```sh
npm ci
npm run check
npm test
npm run build
```

The build replaces Wayfinder.html. Optional browser checks need Python with Playwright and Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python check.py
```

Set CHROMIUM_PATH to select a Chromium executable. Set WF_OUTPUT to a directory outside this repository to retain screenshots and a sample printout.

## Rights and scope

[Non-commercial source licence](LICENSE.md) · [Runtime notices](THIRD-PARTY.txt). AI assisted development, source discovery, drafting and testing. This is a teaching prototype with no independent professional legal sign-off. Public deployment is outside this release.
