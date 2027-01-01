# Verification record · 0.8.0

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
- Browser automation tested multiple classifications of one item, the timeline, procedure status, route SVG and PNG downloads, teaching feedback, and six views at 360 and 1200 pixels. An axe-core scan of these desktop states with WCAG 2.0/2.1 A and AA tags returned no violations. This is not a comprehensive accessibility audit.
- The browser and local helper extracted text from a PDF and read Chinese characters from a PNG with Tesseract chi_sim. The OCR also misread English characters. Always check the original. Mixed image/text PDFs and long scans have limited coverage.
- A simulated chat completion exercised schema filtering, model selection and exact-cache separation. No live provider credentials were used. Provider compatibility, actual costs and real model quality remain unverified.
- The Lean 4 frontend accepted the four theorems in verification/Screening.lean with no errors (lean4-wasm 0.0.0, Init.Prelude). The abstract model proves that blocking withholds a result, unanswered facts remain unknown, an unblocked answer is preserved and changing the first of two independent outcomes leaves the second unchanged. There is no proof of equivalence with TypeScript or of substantive law. With Lean 4 installed, run `lean verification/Screening.lean`.
