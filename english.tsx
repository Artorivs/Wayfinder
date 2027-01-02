import React, { useState } from 'react'
import { choices, choose, evaluate } from './engine.ts'
import type { Act } from './engine.ts'
import { sources, topics } from './rules.ts'
const names: Record<string, string> = {
  penalty: 'A fine or other penalty',
  force: 'Property seized, sealed or demolished',
  permit: 'A licence or permit',
  duty: 'An application that was not acted on',
  info: 'A request for government information',
  taking: 'Land taken or demolition',
  resource: 'Who owns or may use land or forest',
}
export const copy: Record<string, string[]> = {
  issued: [
    'Was the penalty decided on the spot? On-the-spot decisions often have 当场 or 简易程序 in the title.',
    'Yes, decided on the spot',
    'No, decided later',
    'No penalty decision, only a seizure or sealing notice',
  ],
  reply: [
    'How did the authority reply?',
    'It refused to disclose all or part of it',
    'It said no such record exists',
    'No reply at all',
    'It refused to accept the request',
    'Something else',
  ],
  grounds: [
    'What reason was given? The reply often cites Article 14, 15 or 16.',
    'Secrecy, privacy, security or internal documents',
    'Another reason, or none',
  ],
  licence: [
    'What happened to your application?',
    'Refused',
    'Not accepted',
    'No reply at all',
    'Something else, such as withdrawal or change',
  ],
  application: [
    'What was the subject of the application?',
    'A licence or permit',
    'Government information',
    'Protection of personal or property rights',
    'Social security or benefits',
    'No application has been made',
    'Something else',
  ],
  performance: [
    'What did the authority do?',
    'Neither accepted it nor replied',
    'Replied but did nothing',
    'Refused to accept it',
    'Refused to act',
    'Did only part of it',
  ],
  silence: [
    'Has the time limit passed? Usually 20 working days for information requests and licences, otherwise usually 60 days.',
    'Yes',
    'Yes',
    'Yes',
    'Not yet',
    'Unclear, or the authority says it is not responsible',
  ],
  seizure: [
    'What does the document say?',
    'Seizure, sealing or freezing',
    'Enforcement or forced demolition',
    'Confiscation',
    'No document was provided',
  ],
  acquisition: [
    'Which matter is disputed?',
    'The decision to take the property',
    'The compensation decision',
    'The compensation agreement',
    'A decision on who owns the land or forest',
  ],
  resource: [
    'Did an authority decide who owns or may use the land, forest or similar?',
    'Yes',
    'No, it was another decision',
  ],
  existing: [
    'Was this right already lawfully held?',
    'Yes, and the decision affects it',
    'No, this is a first application',
    'Earlier ownership is disputed',
  ],
}
const statuses = {
  required: 'Apply for administrative reconsideration (行政复议) first.',
  limited:
    'Reconsideration first is usually not required. Check for special rules before commencing proceedings.',
  review: 'Professional advice is recommended. The 12348 public legal service hotline may assist.',
  unknown: 'Answer the question above to see the result.',
}
// The usual wording would mislead where nothing can be challenged yet.
const early: Record<string, string> = {
  pending: 'The time limit has not yet expired.',
  noRequest: 'An application to the authority should be made first. Keep proof of submission.',
}
export function English() {
  const [act, set] = useState<Act>({ topic: 'penalty', answers: [] })
  const result = evaluate(act)
  return (
    <article lang="en">
      <h2>Disputing an official decision</h2>
      <p>
        Reconsideration is a free review of a decision by the government or a higher authority. You
        usually have 60 days to apply and should do so promptly. For mainland China only.
      </p>
      <label>
        Which matter concerns you?
        <select value={act.topic} onChange={(e) => set({ topic: e.target.value, answers: [] })}>
          {Object.keys(topics).map((k) => (
            <option key={k} value={k}>
              {names[k]}
            </option>
          ))}
        </select>
      </label>
      {result.path.map(({ id, answer }, i) => (
        <fieldset key={id}>
          <legend>{copy[id]![0]}</legend>
          {choices(copy[id]!.slice(1), answer).map(({ name, i: n, pressed }) => (
            <button key={n} aria-pressed={pressed} onClick={() => set(choose(act, i, n))}>
              {name}
            </button>
          ))}
          <button aria-pressed={answer === -1} onClick={() => set(choose(act, i, -1))}>
            Not sure
          </button>
        </fieldset>
      ))}
      <div role="status" className="cue">
        <strong>{early[result.id] ?? statuses[result.status]}</strong>
      </div>
      <p>
        Each decision needs its own application. This is a teaching tool, not legal advice. Answers
        here are separate from the Chinese pages, which also cover police, work, consumer, family
        and other disputes.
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
