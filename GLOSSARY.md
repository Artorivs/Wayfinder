# Wayfinder · Administrative remedy screening

Wayfinder helps people identify which facts matter when considering administrative reconsideration in mainland China. The vocabulary below describes the interview and its findings.

## Language

### What happened

**Case（案件）**  
One account of a dispute that may involve several **Administrative Acts**.  
_Avoid_ treating a case as a single decision.

**Administrative Act（行政行为）**  
The particular decision, measure or alleged omission being challenged. Two **Administrative Acts** may share a date, issuing authority or **Topic**.

**Factual Event（事实事件）**  
An occurrence as described, such as officers taking goods. It may support more than one **Legal Characterisation**.

**Legal Characterisation（法律定性）**  
A possible legal interpretation of an **Administrative Act**. Several can compete for the same act.  
_Avoid_ counting a second characterisation as a second act.

**Evidence（证据）**  
Material supporting or contradicting one or more assertions. Adding it never changes the number of acts.

**Topic（争议类别）**  
An entry point for asking questions about an **Administrative Act**. Several topics may be relevant to one account.  
_Avoid_ treating a topic as proof of legal classification.

**Narrative（案情描述）**  
The person’s own account of events, which can be vague, contradictory or incomplete.

**Candidate Fact（候选事实）**  
A possible fact inferred from a **Narrative** or document that still needs confirmation.

**Confirmed Answer（已确认答案）**  
An answer the person has selected for a particular question about one **Administrative Act**. Confirmation records what the person asserts, without independently verifying the evidence.

**Unresolved Fact（待核实事实）**  
A material point the person has yet to answer or cannot establish.  
_Avoid_ treating “不能确定” as “否”.

### What the assessment means

**Administrative Reconsideration（行政复议）**  
A procedure in which an administrative reconsideration authority reviews a challenged **Administrative Act**.  
_Avoid_ using “appeal” for both reconsideration and court proceedings.

**Prior Reconsideration Requirement（复议前置）**  
A requirement to seek **Administrative Reconsideration** before bringing the relevant challenge to court.

**Screening Finding（初筛结果）**  
A conclusion about a particular **Prior Reconsideration Requirement** based on the **Confirmed Answers** for one **Administrative Act**.  
_Avoid_ “case verdict”, “guaranteed route” or “eligible to sue”.

**Legal Basis（法律依据）**  
The provisions and applicable versions relied on for a question or **Screening Finding**.

**Counterfactual（情景推演）**  
A hypothetical change to one **Confirmed Answer** used to see whether the **Screening Finding** or the next question changes. It leaves the original answers intact.

**Procedural Route（救济路径）**  
An ordered set of possible steps for challenging an **Administrative Act**, with the conditions for moving between them.

**Procedural Event（程序事件）**  
An occurrence such as service, receipt or filing, with its own date.

**Triggering Event（起算事件）**  
An event that an applicable rule identifies as relevant to starting a particular procedural period. The date printed on a decision is only one candidate date.

## Words on screen

People using the app should not need this vocabulary. The screen says 决定或做法 for an act, 哪一种情况 for a characterisation and 应先申请行政复议 for a prior reconsideration requirement. The terms above are for documents, code and the 查看依据 section.

## Names in the code

| Term | Name in model.ts and engine.ts |
| --- | --- |
| **Case** | `Dossier` |
| **Administrative Act** | `Item` |
| **Legal Characterisation** and its **Confirmed Answers** | `Act`, held in `Item.branches` |
| **Factual Event**, **Procedural Event**, **Evidence** | `Entry` |

`Act` is a legacy name for one line of questioning. It is not an **Administrative Act**.
