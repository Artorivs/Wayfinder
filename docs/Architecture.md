# Wayfinder architecture and data dictionary

Terms follow the [glossary](../GLOSSARY.md). Consequential trade-offs are in the [decision records](adr).

A browser renders an interview and a linked set of case records in memory. The same pure evaluation functions power ordinary screening, professional trace inspection, conditional comparisons and the route view. Teaching exercises have isolated state.

## How information flows

1. The user describes the event. A bundled classifier (recognise.ts, trained by train.mjs) ranks 18 matters and guides.ts supplies general steps. Urgent words always add the police, violence and fraud guides. Seven of the matters are administrative topics that lead to the interview, and a topic can also be picked directly. Optional document extraction returns text for review. Optional AI suggests categories and questions from a separately confirmed excerpt.
2. The user creates an item for a possible act. Each later addition asks whether it is another act, another interpretation of the current one, or not yet known. Interpretations share an item and can be withdrawn. An unconfirmed item is kept with its finding withheld. Independent acts can have the same topic.
3. Each answer advances the question graph. A revised answer removes later answers on that branch. A hypothetical uses a copy.
4. The gate checks act identity, classification and linked conflicts. Procedural status affects the next steps independently of the underlying screening.
5. A short form writes dated records linked to each item. Shared or duplicate records are left for the user to edit under 材料. Editing a linked record invalidates that item's exception confirmation. Unrelated entries preserve it.
6. The optional print report excludes the narrative and free-text evidence labels. The encrypted archive contains the working case, including text.

## Domain records

| Record | Fields and meaning | Invariant |
| --- | --- | --- |
| Dossier | note, items, entries | Narrative length is capped at 12,000 characters |
| Item | id, branches, chosen, identified, conflict, method, proceeding, clear | One identity, several possible classifications. A negative chosen index suspends a definitive result |
| Act | topic, answers | Legacy type name for one interview branch. The enclosing Item represents the possible act |
| Entry | id, kind, date, label, optional passage, links, disputed | A dated or undated fact, procedural event, relationship or evidence record may link to multiple items |
| Topic | name, term, pattern, start, materials | name is shown to people. term is the legal category, shown with the sources |
| Question | title, hint, options, basis | Each choice points to a question or a finding. Explicit uncertainty has the value −1. Options with identical wording must share a target and appear once. Order is fixed by saved archives |
| Finding | status, title, reason, basis | A limited finding cannot establish that direct litigation is available |
| Period | warning or start, nominal, end | A blocked calculation contains no final date |
| Hint | topics, questions | Untrusted model output is restricted to allowlisted topics and short questions, displayed as text |
| Source | title, since, url | Metadata identifies the reference edition. No automatic historical selection |

## Rule maintenance

Edit rules.ts and sources.json together. Review primary Chinese sources, document any exception, add positive, negative and unknown scenarios, then run both verification scripts. Source dates alone cannot resolve transitional law. The question IDs in the app trace support comparison with the corresponding entries in rules.ts. The knowledge index searches local topics and summaries, with optional links to original texts.

## Ordinary penalty example

For a confirmed on-the-spot penalty on 2 August 2026, the 60th calendar day after that date is 1 October. The nationwide schedule shifts the illustrative end date to 8 October. The time calculation is in model.ts. It uses ISO civil dates in UTC to avoid device time-zone drift. The local date of the event must already have been established. It handles specified service methods only, checks for a unique trigger and decision, and requires the user's confirmation that standard assumptions hold.

The model uses the [Administrative Reconsideration Law](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2023/art_70518816df484be18f6b38fa295750bb.html), especially Articles 20–23, 29 and 88, [implementing regulation](https://xzfy.moj.gov.cn/c/2026-05-13/523605.shtml), Articles 23–26, [Civil Procedure Law](https://fgw.sh.gov.cn/cmsres/6b/6b0d874116814ddf9f6c2b07cc4b23b2/ea1ccc500e993cd6fc9a336ae3ca0ef8.pdf#page=18), Article 85 and the official [2026](https://www.beijing.gov.cn/zhengce/zhengcefagui/202511/t20251104_4258873.html) and [2027](https://chinajob.mohrss.gov.cn/h5/c/2026-11-09/635850.shtml) holiday notices. The calendar covers dates from 1 July 2026 through 31 December 2027. Recheck primary sources before updating this range.

There is no general time-bar test. Special laws, omitted notices, disputed knowledge, interruptions, deductions, local calendars, inaction and litigation deadlines require separate assessment. The system depends on truthful user confirmations. It cannot detect every inconsistency.

## AI-assisted development

AI assisted source discovery, rule drafting, TypeScript and Python implementation, test generation, error diagnosis, documentation and screenshot workflows. A human submitting coursework should review every rule, reproduce the tests, explain the design and follow the institution's attribution requirements. No human legal sign-off is claimed.

The optional runtime adapter selects a complex model for long, multi-topic or conflict-indicating excerpts when configured. On loopback endpoints a conservative heuristic prefers the basic model on browsers reporting at most four logical cores or at most 4 GB of device memory. Users can override this. Browser capacity may differ from server capacity. The session cache holds up to 12 exact matches scoped by endpoint, model, review date, prompt revision and excerpt. A separate history of up to 12 topic sets ranks similar prompts by Jaccard overlap. At 0.5 or above it suggests only canonical questions for shared topics. No embeddings, persistent cross-case model history or automatic provider escalation are active.


## Comparisons and temporal assumptions

Comparison snapshots are deep copies of the current case, limited to three and excluded from exports. The separate procedure simulator never infers that a lawsuit is available. It uses a fresh trigger after each stage change. Six calendar months without a corresponding day require individual review. The calendar has a fixed end and excludes local variations.

Entries can carry up to 300 characters of quoted text. An exact match locates the first line in the current narrative if unique. Editing the narrative recalculates the match. Original files, OCR quality, legal effect and authenticity remain for human verification. Candidate dates are grouped per act. Different delivery dates can reflect multiple valid service attempts and pause screening until reviewed.
