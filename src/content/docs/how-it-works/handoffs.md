---
title: "Briefs, messages and handoffs"
description: "How the CEO, CTO, Architect, Team Lead, workers and reviewers pass work, questions and results to each other: written records, short messages that point to them, and one shape for every request and answer."
---

*This page summarises [the Standard](../../standard/), sections 7, 13 and 15.*

Work passes between you, the CTO, the Architect, the Team Lead, and the Team Lead's workers and reviewers. Each leadership role's own helper answers only to that role. Every pass is a request and its answer, and each one is a written record with one writer. A message only points to the record.

## The file is the record; the message is a pointer

A message between role windows reaches its session but carries no read receipt, and it can be lost when that session ends. So:

- Briefs, scope changes, rulings and stop orders are written to their file **before** the message goes out. The receiver acts on the file, so a lost message delays work and never changes it.
- Messages are five lines or fewer.
- Each consequential message has its own id and a kind: **brief, scope, ruling, stop, hold** or **seat**. A hold names what must wait, and the message that ends it names the hold.
- The receiver acknowledges by message id, and acts once per id. A retry resends the same id, and the receiver keeps the ids it has handled in its state file, so a retry that arrives after a compaction is not acted on twice.
- A sender that gets no acknowledgement resends once when the receiver goes idle; after that it records the gap and raises it at its next check-in. Nothing waits on a clock to deliver or answer a message.
- Inside a brief, the Team Lead messages the CTO at milestones, not at each step. These are reporting points, not your milestones. A lane's opening, verdict, fix round or merge is a dated line in the lane file.
- **You never relay between windows.** Anything you are asked to paste names its target window.

## One shape for every request and answer

1. **A request** names its id and kind, who asks whom, what is asked, what the answer must hold, and the budget where there is one.
2. **An answer** opens with the answer itself (a review's verdict comes last instead). It says what it rests on, with the same marks a brief uses for its grounding (exists, designed, new, inferred, unverified), and what was not read. It ends with whose decision comes next and what was not checked or not answered.
3. **A form is sized to the work.** Where the size varies, the short form is the floor.
4. **The forms are templates** that `/atrio` writes into the project: a brief, a lane file, a consult's answer and a review record. The project's check can read a record and say whether it holds its form. It shows that the parts are there, never that they are true, and no hook or merge condition runs it yet: a role runs it.

## Every handoff

| Handoff | Request | Answer |
| --- | --- | --- |
| A decision of yours | CTO: the brief's decisions, or your page | your words, recorded by the CTO |
| A brief | CTO: the brief | Team Lead: the acknowledgement, then the lane file |
| A consult | CTO: a brief. Team Lead: its lane file | Architect: a file in the docs |
| A lane | Team Lead: the lane file and the worker's brief | worker: its branch and its report |
| A lane's contract | Team Lead: the lane file | worker: its requirements checked, or its refusal; reviewer: the contract part of its record |
| A review | Team Lead: the reviewer's brief | the reviewer's result, recorded by the Team Lead |
| The docs after a merge | Team Lead: the lane file names them | Architect: the docs, corrected |
| The report | none | Team Lead: the lane file's last part |
| Product acceptance | Team Lead: the report | CTO: the brief's last part, and the backlog |
| A milestone | CTO: your page | your word, recorded by the CTO |
| A scope change, a ruling, a stop, a hold | its maker's own file | the acknowledgement, by id |
| A hand-over | the role's state file | the check-in |
| The charter, the project's page of intent | `/atrio` writes it once, after you confirm it; later the CTO, on your recorded word | your words, recorded by the CTO |
| A Team Lead's sub-agents, before it hands over | Team Lead: one line to each that is running | a worker's pushed branch; a reviewer's or helper's final answer |

## Who talks to whom

| Seat | Talks to |
| --- | --- |
| You (CEO) | the CTO |
| CTO | you, the Team Lead, the Architect, its helper |
| Architect | the CTO and the Team Lead, its helper; you, when you ask for a deep view |
| Team Lead | the CTO, the Architect, its workers, reviewers and helper |
| Worker | the Team Lead |
| Reviewer | the Team Lead |
| Helper | its own role only |

**A consult's answer** from the Architect holds the answer first; what was read and what was not; the advice, question by question; what each role decides next; and what it leaves unanswered. What became of the advice is added later as dated lines.

**A disagreement between the CTO and the Architect** comes to you as one page with both views side by side, never averaged.

<small>Summarised from [the Standard](../../standard/) as of version 2.8, December 22, 2026. The Standard is the text that binds.</small>
