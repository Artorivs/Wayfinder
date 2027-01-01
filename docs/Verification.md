# Verification record · 0.3.0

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

These checks cover the implemented model and selected user interactions. They do not prove legal completeness, authentication of source documents, compliance, WCAG conformance or compatibility with every browser. Browser storage outside the app, downloads and print history remain under user control. Use synthetic cases. The planned temporal engine, external model adapters, encrypted archives and formal proofs are outside this release.
