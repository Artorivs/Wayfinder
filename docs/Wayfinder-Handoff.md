# 问津 · Wayfinder — Project handoff for another AI model

**Historical baseline** — v0.3.0, GitHub repository Artorivs/Wayfinder (private at the time), commit `5644cc015e928404666da015513614bfb161fdfa1af1eff96098c5773fd7032d`.

**Original design interview** — The owner accepted the domain model in Q51. The proposed visualisation in Q52 is still open. The owner requested a portable record for other models. Use this as background for the owner’s next request. There is no automatic instruction to restart an interview, change files or publish anything.

## Current engineering snapshot · v1.2.0

The owner asked for free-text analysis, a default model without setup, a wider scope, and removal of the question whether reconsideration is needed first. The home screen now takes an account in ordinary words. recognise.ts ranks matters with a model trained by train.mjs on training/phrases.txt, and guides.ts holds the general steps. Do not present these steps as conclusions. Keep training/check.txt out of training. A hosted language model was discussed but not built, because a key in a public page can be taken and accounts would leave the device.

Read CHANGELOG.md, README.md, GLOSSARY.md and docs/Verification.md first. The owner asked for fewer words, fewer terminology judgements for laypeople and a more direct website. Ask only what a person can see or remember, and keep legal terms behind 查看依据. Question ids, option order and stored Chinese enum values are fixed because archives depend on them. Display names may change. The owner then asked for formal wording without 你 or 您. Omit the subject, or use 使用者 or 本人 where one is needed. GitHub Pages serves the main branch at https://artorivs.github.io/Wayfinder/ and index.html opens the app. Full localisation, live model validation, independent legal and security review, real-device accessibility and broader procedural coverage remain open. The source and current tests take precedence over earlier design notes.

## Previous engineering snapshot · v1.0.0

This coursework release finished the Q51 behaviour by asking how each new item relates to the current act, and fixed defects found in review. The repository is public and the owner has confirmed that this is intended. The QR points to it.

## Previous engineering snapshot · v0.9.9

The release candidate added case comparison, independent simulations, evidence excerpts, service conflict warnings, offline shell installation, limited English practice, topic reuse and browser checks.

## Previous engineering snapshot · v0.8.0

The owner asked for all feasible local work to be completed. This later build implements working versions of several earlier proposals. The design interview stopped at Q51. Treat Q52–Q55 as prototype choices for evaluation, without claiming separate owner approval. No interview restart is needed.

- Local browser app, seven-topic screening, independent and unresolved acts, several classifications per act, shared dated records, gates for conflicting facts and switchable procedural views.
- Ordinary penalty reference dates using a bounded 2026–27 calendar. The system still does not calculate general litigation deadlines or cover every remedy.
- Optional encrypted .wfc exports, local PDF and image helper, session-scoped AI suggestions using a configurable chat endpoint, five teaching questions, reasoning traces, interactive comparisons and SVG/PNG route exports.
- Tested through TypeScript, Node, seeded properties, Chromium, a local document helper, automated accessibility checks and four small Lean propositions. Only a mock provider was tested. No formal proof about the implementation or interpretation of law.
- Code map additions include model.ts for linked records, status and calendar logic, workspace.tsx for visualisations, privacy.ts for archive and provider functions, extras.tsx for optional tools, helper.py for document extraction, verify.mjs and integration.py for checks. Read README.md, SECURITY.md and docs/Verification.md for exact operational limits.
- The repository was private at this stage. Public hosting, real-world legal review, broader time rules, independent browser and privacy audits, live model validation and production governance remain open. The application stores relationships in linked records. It has no persistent graph server or automatic evidence reconciliation.

## 1. Purpose and deliverables

Wayfinder helps users navigate administrative disputes in mainland China. Its first practical question is “我需应先申请行政复议吗？” The system should identify the relevant administrative act, ask for missing facts, explain the applicable rule and show what remains uncertain.

The original coursework brief reads as follows.

> 单人完成：利用AI辅助搭建应用/工具，要求能够实际运行，解决某个法律场景下的需求，最好能发布上线。最终提交：设计和使用说明文档，文档中需展示工具运行或应用使用时的截图（word和PDF各一份）；工具/应用的获取方式（如网页链接、小程序等）以供实际使用并考核评价，若未上线可提交代码文件

The owner wants a maintainable application with research-quality features. The student should be able to explain the design, legal reasoning, testing and use of AI. No deadline was specified. Use Simplified Chinese for the interface, demonstrations and submission documents. Use English for technical documentation and code, with bilingual terminology where useful. Keep authorship details factual.

**Brand** — 问津 · Wayfinder. “问津于法，循理而行。” / “Find your way through the law.”

## 2. Historical baseline · v0.3.0

The application is a single HTML file built with React, TypeScript and esbuild. It runs offline. A narrative suggests topics through keywords. The user selects answers to adaptive questions. Each act has an independent assessment, a reasoning trace, statutory references and a comparison view. A searchable index links to official texts. Printed reports omit free text but still contain selected facts.

The seven entry points are 行政处罚、信息公开、申请履职、行政许可、行政强制、征收征用 and 资源权属. Coverage is preliminary. The release screens selected prior reconsideration requirements. It does not determine every route, competent authority, admissibility condition or deadline.

| Result shown | Interpretation |
| --- | --- |
| 应先申请行政复议 | The selected facts trigger the specific prerequisite tested. |
| 所查前置条件未满足 | This condition was not established. Direct filing may still be restricted. |
| 事实不足 | A material fact is unanswered or uncertain. |
| 需人工核实 | The classification, interpretation or coverage needs human review. |

The release record reports 11 questions, 25 terminal findings, 85 complete paths, 25 unresolved prefixes, 187 answer revisions and 24 scenario assertions. Offline Chromium checks covered five viewport widths. These tests verify programmed behaviour. Independent legal review remains outstanding.

## 3. Accepted decisions through Q51

### How to represent a case

The owner approved a graph model in Q51. Keep the following concepts separate and support many-to-many links. The number and identity of acts can remain uncertain.

| Concept | Meaning |
| --- | --- |
| Case · 案件 | The dispute as a whole, potentially involving several acts. |
| Factual event · 事实事件 | An occurrence as described, such as officers taking goods. |
| Administrative act · 行政行为 | A decision, measure or alleged omission that may be challenged. |
| Legal characterisation · 法律定性 | A possible legal interpretation. More than one can fit the same event. |
| Procedural event · 程序事件 | An occurrence such as service, receipt or filing with its own date. |
| Evidence · 证据 | Material supporting or contradicting one or more assertions. |
| Legal relationship · 法律关系 | The parties’ relevant powers, interests, rights or duties. |
| Remedy · 救济途径 | A means of seeking redress. Its availability may depend on procedural conditions. |

**Historical gap.** The v0.3.0 model still stores one topic and an ordered answer sequence per act. Its interview questions already form a graph. The later v0.8.0 model links events, evidence, candidate acts and classifications without a separate database. The owner did not require a graph database.

### How reasoning should work

- Preserve the difference between a person’s narrative, a machine suggestion, a confirmed answer and an independently verified fact. Ask targeted questions when the description is vague.
- Adding a document or another possible classification alone must never increase the confirmed act count. Keep independent assessments usable when one branch is uncertain.
- Changing an answer invalidates dependent answers on that branch. Counterfactual comparisons use a copy. Changing the narrative currently refreshes suggestions while preserving selected answers.
- Represent prerequisites, alternatives, parallel routes, exclusions and dependencies. Attach a legal basis, relevant version and review status to each rule. Expose the supporting facts and rule path.
- AI may assist with comprehension and explanation. The confirmed facts and deterministic rules control screening findings and calculations. Do not infer permission to sue from a negative test.

### Engineering, privacy and distribution

- Prefer simple, testable modules and minimal dependencies. Preserve the working offline interview. The owner is comfortable with Python, JavaScript, TypeScript and R.
- Planned AI support includes provider-neutral adapters and routing by complexity, device capacity, privacy, cost and latency. If no suitable model is available, continue through structured questions.
- Reuse safe question patterns. Never transfer one person’s facts or outcome to another case because wording is similar. Invalidate reused work when relevant facts, law, rule versions or model settings change.
- Use temporary sessions by default. Future persistence should be opt-in and encrypted. Protect credentials, redact diagnostics and verify release integrity. Client-side executable code cannot be guaranteed secret on the user’s device.
- The intended audiences are the public, professional users and students. Preserve accessible responsive layouts, keyboard support, light and dark themes, clear legal limitations and accurate AI disclosures.
- The project uses a non-commercial source-available code licence. Original documentation and teaching examples use CC BY-NC 4.0. Third-party materials retain their own terms. The repository is now public. GitHub Pages hosts a static copy. Wider public service remains subject to separate review.

## 4. Worked example for checking future designs

> 城管拿走了我的货物，几天后我收到了罚款决定书。决定书载明的日期比我签收的日期早。两件事可以一起处理吗？

The removal is a reported event. “拿走” alone leaves its legal character unresolved. An inventory describing seizure may clarify that same event. The user’s earlier word “没收” does not establish another act. A later decision mentioning confiscation and a fine may require further analysis of the number of acts.

Ask what each document says, which action it concerns and when it was made or served. A later receipt date alone cannot establish when a penalty was decided. Preserve the removal’s uncertainty while assessing a separately established penalty. Changing the penalty answer in a hypothetical must leave the original facts intact.

The example does not establish a deadline. A date printed on a document, the date of service and the date of actual knowledge can represent different events.

## 5. Historical design proposals · prototype choices, no separate approval recorded

| Question | Proposal under discussion | Case that tests it |
| --- | --- | --- |
| Q52 · Visualisation | Connect a legal relationship map, a procedural route map and a timeline. Label conditional branches explicitly and provide a text equivalent. | Can the user explore the fine while the nature of the removal is unresolved? |
| Q53 · Dates | Start with events. Show a calculated date only when the source, version, triggering facts and relevant exceptions are established. | What should appear when service is disputed or a notice is incomplete? |
| Q54 · Conflicts | Keep competing accounts with their sources. Ask a focused follow-up and suspend only affected conclusions. | The person reports silence but a letter appears to refuse the same request. |
| Q55 · Release criteria | Require reviewed examples, date-boundary tests, an offline demo and a report identifying unresolved dates. | Does correcting one date preserve another act and its comparison? |

### Behaviour since v1.0.0

Each test case above is a regression check at the end of verify.mjs. This records what the build does. It does not record owner approval of Q52 to Q55.

| Question | Current behaviour |
| --- | --- |
| Q51 · accepted | A new item is another act, another reading of the current act, or an unconfirmed entry whose finding is withheld. |
| Q52 | Deadlines and next steps share one view, with records beside it. An untriggered rule never produces an instruction to sue. |
| Q53 | A printed date earlier than receipt is accepted. A different date of knowledge, or a missing service date, withholds the estimate. |
| Q54 | A disputed record suspends the linked acts only. The person marks the dispute. Contradictions in free text are not detected. |
| Q55 | Correcting a service date clears the confirmation for that act. Other acts and saved comparisons are unchanged. |

If the owner explicitly asks to resume the design interview, the next unresolved point is Q52. A useful first question is whether the initial release should present all three views or begin with a single route map that expands to show facts and dates. If the owner asks for another task, follow that request directly.

## 6. Technical reference and remaining work

The project can be discussed from this document alone. For code changes, verify the current checkout or obtain a source snapshot. The public repository can be cloned without credentials.

| File | Role |
| --- | --- |
| Wayfinder.html | Generated offline application |
| app.tsx and style.css | Interface, reasoning trace, comparisons and printing |
| engine.ts | Evaluation, answer revision and topic suggestions |
| rules.ts and sources.json | Questions, findings, legal references and effective dates |
| test.mjs and check.py | Rule coverage and Playwright smoke tests |
| docs/Verification.md | Recorded scope, checks and limitations |
| docs/Wayfinder-Guide.docx and .pdf | Illustrated submission manuals |

The release uses Node.js 24. From the repository root, run `npm ci`, `npm run check`, `npm test` and `npm run build`. The build rewrites Wayfinder.html. Browser checks use Python Playwright and Chromium via `python check.py`.

The original planned sequence after v0.3.0 is procedural routes and time analysis, optional AI and caching, document processing, audience-specific modes, expanded verification and release preparation. Runtime LLMs, OCR, encrypted archives, a deadline engine and Lean proofs were not present in the recorded build.

**Reference sources.** The baseline uses the [Administrative Reconsideration Law](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2023/art_70518816df484be18f6b38fa295750bb.html), its [implementing regulation](https://xzfy.moj.gov.cn/c/2026-05-13/523605.shtml) and the [Administrative Litigation Law](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2025/art_ba3b20d736d14aeeb1ace665f0f51a21.html). Check the applicable Chinese text, effective dates, special provisions and exceptions before giving legal guidance or encoding a calculation. Treat the release record as a project snapshot.
