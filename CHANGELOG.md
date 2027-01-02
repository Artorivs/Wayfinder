# Release history

## 1.2.2 · 2027-01-02 · Updates reach visitors at once

- Opening the site now asks the server for the current version. Before, a browser could reuse an old copy for up to ten minutes.
- A page left open says when a newer version has been published and offers to refresh.
- The examples are now covered by tests on 期限与材料. No other behaviour changed.

## 1.2.1 · 2027-01-02 · Time limits for every matter

- 期限与材料 now uses what was typed under 情况核对. It lists the usual time limits and papers to prepare for the recognised matter. Before, it asked for a matter to be chosen unless an administrative question had been started.
- Text typed without pressing 分析 is analysed when the page is opened. If nothing is recognised, all 18 matters are offered.
- The comparison page explains why a plan cannot be saved yet. Fixed a typing error there.
- Rules, recognition, saved answers and the archive format are unchanged.

## 1.2.0 · 2027-01-02 · Free-text analysis

- The first screen asks what happened. 分析 recognises the matter, using a small classifier trained for this project and bundled with the page. No account, key or setup is needed and nothing is uploaded.
- Scope widened from seven administrative topics to 18 matters. New guides cover police checks and detention, work, consumer purchases, traffic accidents, domestic violence, fraud, debts and contracts, housing and neighbours, family and inheritance, personal injury and reputation, and court proceedings. Each gives general steps, contacts and sources.
- Parts of a guide that match the description open first. Personal safety, police and fraud are offered whenever their usual words appear.
- The app no longer opens by asking whether reconsideration must come first. The seven administrative topics keep their questions and results.
- Added 13 official sources. The pages for the Litigation, Penalty and Compulsory Enforcement Laws were read again for the provisions cited in the guides.
- Rules, saved answers and the archive format are unchanged.

## 1.1.1 · 2027-01-02 · Formal wording

- Questions, results, notices and documents now use formal written Chinese without addressing the reader directly. The English page was revised in the same way. Specialist terms remain behind 查看依据.
- The cross-browser check waits until the window has focus before pressing a key. WebKit otherwise lost the key press at times.
- Rules, results, archives and saved answers are unchanged.

## 1.1.0 · 2027-01-02 · Plain language

- The first screen asks one question with seven choices. Writing an account is optional and folded away. Less used tools are under 更多.
- Questions ask what a person can see or remember, such as the title of a document. Legal categories, articles and the reasoning trace are behind 看依据 and stay in the printout.
- Results are one short heading and one reason. Unclear cases point to the 12348 legal service hotline. A matter that is not yet overdue, or has not been applied for, now says so in the heading.
- Dates are entered in a short form for each decision instead of linked event records. On-the-spot decisions no longer ask how the document arrived. The evidence filter was removed. Records remain under 材料.
- The website root opens the app directly.
- Cited the sources of the time limits shown in the questions: Article 42 of the Administrative Licensing Law and Article 33 of the Regulations on Open Government Information.
- The WF-0.8 archive format and the meaning of saved answers are unchanged.

## 1.0.0 · 2027-01-02 · Coursework release

- Adding an item now asks whether it is another act, another reading of the current act, or not yet known. Before, a repeated topic or an already ambiguous item was added as a second act without asking.
- A candidate classification added by mistake can be removed. Archives listing the same classification twice are rejected.
- The browser asks for confirmation before a refresh or closed tab discards a case.
- Fixed the date picker icon and other native controls in dark mode, lost spacing in three labels and the position of the report buttons. Editing a record now scrolls to the form.
- Masking before an optional AI request now covers mobile numbers written with spaces or hyphens.
- Cited Article 34 of the Reconsideration Law in the procedure exercise.
- Added the glossary, five decision records and regression cases for interview questions Q51 to Q55. Accessibility scans now cover light and dark themes.
- Corrected documents that still described the repository as private. It is public.
- The WF-0.8 archive format is unchanged.

## 0.9.9 · 2027-01-02 · Release candidate

- Added an isolated seven-scenario procedure exercise and comparison of up to three in-memory dossiers.
- Added linked excerpts with line lookup, shared-record filtering, chronology checks and competing service-date warnings.
- Added English practice for the seven screening topics and four Chinese examples.
- Added related-topic suggestions, a local device heuristic, manual model selection, endpoint-change credential clearing and a response size cap.
- Added app installation files, a read-only CI workflow, review fingerprints, keyboard and browser checks, three small abstract proofs and revised classroom materials.
- Preserved the WF-0.8 encrypted container format. Optional excerpts are included in new exports. Keep the original before opening an older file.

## 0.8.0

Introduced linked events, alternative classifications, first-application date estimates, encrypted archives, optional document processing, a model adapter and teaching exercises.
