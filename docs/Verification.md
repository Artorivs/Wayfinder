# Verification record · 1.1.1

Version 1.1.1 changes wording only. Every path reaches the same finding as in 1.1.0, and the checks below were repeated.

## Review for this release

- Wording changed. Every question kept its id, option order and target, so all 85 paths still reach the same finding. Tests reject specialist terms in questions, answers and reasons, and reject merged answers with different targets.
- The time limits now shown to users were checked on 1 January 2027 against Article 42 of the [Administrative Licensing Law](https://www.stats.gov.cn/gk/tjfg/xgfxfg/202503/t20250306_1958906.html) and Article 33 of the [Regulations on Open Government Information](https://www.gov.cn/zhengce/content/2019-04/15/content_5382991.htm). Both allow extensions, which the question mentions.
- Chromium 159 passed the interface, date form, archive, comparison, offline and accessibility checks. Opening index.html leads to the app. Firefox and WebKit run in the CI workflow.
- No usability test with laypeople has been done. Plain wording is a design judgement, not a measured result.

## Review for 1.0.0

- On 1 January 2027 the encoded rules were compared again with the official Chinese texts of the Reconsideration Law (Articles 11, 20–29, 34, 62 and 88), the implementing regulation (Articles 23–26, 30 and 31), the 2026 SPC interpretation (Articles 2–7) and both holiday notices. No discrepancy was found in the provisions used. The pages for the Administrative Litigation, Penalty and Compulsory Enforcement Laws could not be retrieved in this review, so those citations rest on the earlier check. This was an AI-assisted comparison, not a legal sign-off.
- Cases for interview questions Q51 to Q55 run in verify.mjs, covering renamed and withdrawn classifications, route wording, differing dates, isolated conflicts and a corrected service date.
- The accessibility scan covers eight views in light and dark themes with no reported violations. Chromium 159 passed the interface, archive, comparison, offline reload and discard-confirmation checks. Firefox and WebKit run in the CI workflow.
- The optional PDF and image extraction, live AI providers and the Lean file were not exercised again. Their code is unchanged, apart from wider masking of mobile numbers before an AI request.

The sections below were first recorded for earlier builds. Their automated checks were rerun except where noted above.

The review covers selected provisions of the [Administrative Reconsideration Law](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2023/art_70518816df484be18f6b38fa295750bb.html) and [implementing regulation](https://xzfy.moj.gov.cn/c/2026-05-13/523605.shtml). Treat the Chinese texts as authoritative. Check other laws and administrative regulations under Article 23(1)(5) separately.

| Scenario | Expected treatment | Basis |
| --- | --- | --- |
| On-the-spot penalty vs later decision | Only the former triggers the tested penalty prerequisite | Law 23(1)(1) |
| Existing resource right affected by a title decision | Check prior acquisition and nature of decision | Law 23(1)(2) |
| Qualifying request left unanswered when due | Prior reconsideration indicated | Law 23(1)(3), regulation 30(1) |
| Explicit nonacceptance, refusal or partial performance | Excluded from this particular omission test | Regulation 30(2) |
| Non-disclosure on designated grounds | Includes partial refusal | Law 23(1)(4), regulation 31 |
| Two distinct acts | Analyse separately, avoid merging applications | Law 22 |

## Automated coverage

- TypeScript strict checking and single-file build succeeded.
- Node tests reached 85 terminal paths, 25 unresolved prefixes, 11 questions and 25 distinct findings. Across 187 revisions, setting an earlier answer to unknown cleared dependent choices. A separate set of 24 example assertions checks expected statuses.
- Playwright ran Chromium offline. It exercised duplicate topics, removal, changed answers, optional reasoning, scenario comparison, search, and a sample printout. It checked horizontal overflow on the information disclosure interview at widths 320, 375, 768, 900 and 1280 pixels in dark mode. No external web requests occurred in the exercised flows. Links to official sources deliberately open external sites.
- Text extraction on the one-page print sample confirmed the structured answer appeared and the free-text marker was absent.

These checks cover the implemented model and selected user interactions. They do not prove legal completeness, authentication of source documents, compliance, WCAG conformance or compatibility with every browser. Browser storage outside the app, downloads and print history remain under user control. Use synthetic cases.

## Extended verification

- The second Node suite ran 1,000 seeded date and independence checks with fast-check, along with fixed calendar, cutoff, conflict, missing-data, service and accepted-proceeding examples. A repeated local build produced the same HTML checksum.
- The 2 August 2026 scenario produces a nominal 1 October and adjusted 8 October. Both appeared in the PDF print sample. Scenarios with conflicting evidence or unsupported dates suppress the estimate. The calendar tests check algorithmic properties and selected boundary examples. They do not independently certify every holiday.
- Web Crypto round-trip tests recovered the input, rejected an incorrect password and rejected changed ciphertext. A browser download, session clear and import restored linked events. No cryptographic security assessment is claimed.
- Browser automation tested multiple classifications of one item, the timeline, procedure status, route SVG and PNG downloads, teaching feedback, and eight views at 360 and 1200 pixels. An axe-core scan of these desktop states with WCAG 2.0/2.1 A and AA tags returned no violations. This is not a comprehensive accessibility audit.
- The browser and local helper extracted text from a PDF and read Chinese characters from a PNG with Tesseract chi_sim. The OCR also misread English characters. Always check the original. Mixed image/text PDFs and long scans have limited coverage.
- A simulated chat completion exercised schema filtering, model selection and exact-cache separation. No live provider credentials were used. Provider compatibility, actual costs and real model quality remain unverified.
- The Lean 4 frontend accepted the seven theorems in verification/Screening.lean with no errors (lean4-wasm 0.0.0, Init.Prelude). The abstract model proves that blocking withholds a result, unanswered facts remain unknown, an unblocked answer is preserved and changing the first of two independent outcomes leaves the second unchanged. There is no proof of equivalence with TypeScript or of substantive law. With Lean 4 installed, run `lean verification/Screening.lean`.


## Procedure exercises and regression checks

| Exercise | Evidence needed for the assumed trigger | Primary reference |
| --- | --- | --- |
| Ordinary or simplified review | Confirmed acceptance date and applicable procedure, excluding extensions and interruptions | [Reconsideration Law, Art. 62](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2023/art_70518816df484be18f6b38fa295750bb.html) |
| Upheld or changed decision, refusal to accept or dismissal of application | Verified service of that decision, with complete notice | [2026 SPC interpretation, Art. 6](https://www.court.gov.cn/fabu/xiangqing/498801.html) |
| Overdue review | Independently established expiry of the review period | [Administrative Litigation Law, Arts. 26 and 45](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2025/art_ba3b20d736d14aeeb1ace665f0f51a21.html) |
| Direct action | Permissibility established separately, actual or constructive knowledge of both content and actor | Litigation Law Art. 46 and SPC interpretation Arts. 2–5 |

The simulator withholds dates before confirmation or outside July 2026 through December 2027. Tests include a 15-day period beginning after service on 16 September 2026, with nominal end 1 October and adjusted end 8 October. The three additional Lean theorems cover withholding or preserving a hypothetical date according to two flags. They do not prove calendar arithmetic.

Run node impact.mjs after updating any law or rule. The baseline covers 85 paths, seven exercises and four implementation files. A source metadata change conservatively flags every path citing that instrument. Inspect the affected cases, check the official text and effective date, update the expected tests, then run node impact.mjs --record and review the diff. A change to an external page alone is invisible until a maintainer updates the repository. Earlier-law selection is outside scope.

The cross-browser test passed in Chromium 158, Firefox 153 and Playwright WebKit 26.5 with HTTP requests blocked. It includes keyboard selection, two case snapshots, a stage change, an English question, a passage lookup and mobile widths. The same engines are rerun in CI for each push. Playwright WebKit is a proxy for engine compatibility. Physical Safari devices and assistive technologies require separate testing. Chromium also passed an offline reload with an empty case after the service worker cached only four assets.
