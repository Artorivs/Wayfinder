import React, { useState } from 'react'
import { choose, evaluate } from './engine.ts'
import type { Act } from './engine.ts'
import { sources, topics } from './rules.ts'
const names: Record<string, string> = {
  penalty: 'Penalty',
  force: 'Compulsory measure or enforcement',
  info: 'Government information',
  duty: 'Statutory duty',
  permit: 'Licence',
  taking: 'Expropriation or requisition',
  resource: 'Natural resource rights',
}
export const copy: Record<string, string[]> = {
  issued: [
    'When was the penalty decision made? Check the decision itself. Delivery or payment on site is insufficient.',
    'On the spot',
    'Later',
    'Only a seizure or sealing order',
  ],
  reply: [
    'How did the authority respond?',
    'Full or partial refusal to disclose',
    'No records found after search',
    'No reply yet',
    'Express refusal to accept the request',
    'Other response',
  ],
  grounds: [
    'Does the refusal rely on Articles 14–16 of the government information disclosure regulations?',
    'Yes',
    'Another basis',
  ],
  licence: [
    'What happened to the licence application?',
    'Licence expressly denied',
    'Application expressly rejected at intake',
    'No response',
    'Another licensing decision',
  ],
  application: [
    'What did you ask the responsible authority to do?',
    'Issue a licence',
    'Disclose information',
    'Protect lawful rights',
    'Provide social security benefits',
    'No request filed',
    'Something else',
  ],
  performance: [
    'How did the authority respond?',
    'No acceptance or no reply',
    'No actual performance',
    'Express refusal to accept',
    'Express refusal to perform',
    'Partial performance',
  ],
  silence: [
    'Has the time for performance expired? Check receipt, supplements and extensions first.',
    'No acceptance within the prescribed period',
    'Accepted but reply overdue',
    'Duty due and unperformed',
    'Still within time',
    'Disputed duty or timing',
  ],
  seizure: [
    'What does the document record?',
    'Sealing, seizure or freezing',
    'Compulsory enforcement decision',
    'Confiscation as a penalty',
    'On-site action only',
  ],
  acquisition: [
    'Which act do you challenge?',
    'Expropriation or requisition',
    'Compensation decision',
    'Compensation agreement',
    'Separate title determination',
  ],
  resource: [
    'Is there a decision confirming ownership or use rights over natural resources?',
    'Yes',
    'Another natural resources decision',
  ],
  existing: [
    'Does it allegedly infringe ownership or use rights previously acquired by law?',
    'Yes',
    'First acquisition only',
    'Prior right disputed',
  ],
}
const statuses = {
  required: 'Apply for administrative reconsideration first under the provision checked.',
  limited:
    'This prerequisite was not triggered. Check other rules before considering a direct court action.',
  review: 'Further legal review is needed.',
  unknown: 'More facts are needed.',
}
export function English() {
  const [act, set] = useState<Act>({ topic: 'penalty', answers: [] })
  const result = evaluate(act)
  return (
    <article lang="en">
      <small>MAINLAND CHINA · INDEPENDENT PRACTICE</small>
      <h2>Must I seek administrative reconsideration first?</h2>
      <p>
        Check one act at a time. This exercise resets when you leave it. The Chinese workspace holds
        the main case, evidence and timeline. Use fictional facts only. Verify all deadlines
        immediately.
      </p>
      <label>
        Disputed act
        <select value={act.topic} onChange={(e) => set({ topic: e.target.value, answers: [] })}>
          {Object.keys(topics).map((k) => (
            <option key={k} value={k}>
              {names[k]}
            </option>
          ))}
        </select>
      </label>
      {result.path.map(({ id, answer, question }, i) => (
        <fieldset key={id}>
          <legend>{copy[id]![0]}</legend>
          {question.options.map((_, n) => (
            <button key={n} aria-pressed={n === answer} onClick={() => set(choose(act, i, n))}>
              {copy[id]![n + 1]}
            </button>
          ))}
          <button aria-pressed={answer === -1} onClick={() => set(choose(act, i, -1))}>
            Unsure
          </button>
        </fieldset>
      ))}
      <div role="status" className="cue">
        <strong>{statuses[result.status]}</strong>
        <p lang="zh-CN">{result.reason}</p>
      </div>
      <p>
        Official Chinese texts open online. Check jurisdiction, procedural status and special
        legislation separately. This educational exercise provides no individual legal advice.
      </p>
      <div className="refs" lang="zh-CN">
        {result.basis.map(([id, a]) => (
          <a key={id + a} target="_blank" rel="noreferrer" href={sources[id].url}>
            {sources[id].title}
            {a} ↗
          </a>
        ))}
      </div>
    </article>
  )
}
