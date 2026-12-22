---
title: "Governance and assurance"
description: "Who decides what, how much process each kind of work gets, and how the standard is separated from your installation and your project."
---

## Different work requires different assurance

Not every task deserves the same amount of process.

|              | Fast                             | Standard                        | High assurance                                                             |
| ------------ | -------------------------------- | ------------------------------- | -------------------------------------------------------------------------- |
| Typical work | Small, low-risk changes          | Features and ordinary bug fixes | Security, sensitive data, critical interfaces and consequential operations |
| Planning     | Short brief and challenge        | Normal TL planning              | Explicit risk and failure analysis                                         |
| Architecture | No consultation unless justified | Consult when required           | Consult before building                                                    |
| Verification | Targeted tests and required CI   | Normal project verification     | Additional independent evidence                                            |
| Review       | Short independent review         | Full two-stage review           | Stronger scrutiny and risk evaluation                                      |

Each class uses the same organisational structure.

The difference is the amount of planning, consultation, testing and independent verification required.

Mandatory project requirements apply to every class.

## Governance and authority

The organisation separates product authority, engineering authority and implementation responsibility.

| Decision                                       | Owner                                 |
| ---------------------------------------------- | ------------------------------------- |
| Strategic direction and governing rules        | CEO                                   |
| Roadmap, priorities and delegated budgets      | CTO                                   |
| Product acceptance                             | CTO                                   |
| The architecture's standing rules: boundaries, conventions, interfaces, dependencies | Architect                             |
| Engineering decisions within an approved brief | Team Lead                             |
| Implementation                                 | Worker                                |
| Independent verification                       | Reviewer                              |
| Code integration                               | Team Lead                             |
| Production release                             | CEO or explicitly delegated authority |

The Architect decides the architecture's standing rules and records each in the docs before it binds. A change that moves scope, cost or order goes to the CTO first, and a new design or a major commitment is yours. When a brief needs to depart from a standing rule, the Team Lead asks before building, and the Architect changes the rule, records an exception or says no. The full table is in [the Standard](../../standard/#2-authority).

The objective is to establish clear boundaries that do not depend entirely on an agent's willingness to follow instructions.

Where the harness supports it, restrictions are reinforced through tool-call guards, repository protections, path classification and integration controls.

The standard also establishes limits on autonomous learning. Agents can improve how they operate within their authority, but they cannot redefine that authority.

## The standard and its implementation

The canonical [ATRIO Standard](../../standard/) defines the organisation, its authority, engineering process, governance and recovery mechanisms.

It separates three layers.

| Layer                | Responsibility                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------- |
| Standard             | The organisation and its operating rules.                                                     |
| Installation profile | Available models, machine configuration and verified harness capabilities.                    |
| Project profile      | Architecture, technology stack, tests, CI, release process and project-specific requirements. |

This separation allows the same organisational methodology to be applied to different software projects without duplicating or redefining its governing rules.

Claude Code is the first reference implementation.

The methodology itself is not intended to depend on a particular model or provider. However, a compatible agent environment must provide the necessary capabilities, including:

- Persistent sessions and context compaction.
- Lifecycle hooks and tool-call controls.
- Identifiable sessions and sub-agents.
- Explicit model and tool selection.
- Communication between sessions, including the ability to wake idle receivers.

Different environments may provide different levels of enforcement and reliability. These differences should be documented rather than hidden behind a common interface.

## What success looks like

My objective with ATRIO is to maximise sustained product value per unit of human attention, time and money, without compromising correctness, security or maintainability.

The standard begins with a small set of operational measurements:

- Cost per accepted deliverable.
- Lead time from brief to accepted capability.
- Review rounds per merged pull request.
- Operational CEO interventions.

As the project develops, additional measurements may include engineering rework, escaped defects and coordination overhead.

I am not particularly interested in how many agents are running, how many lines of code they generate or how many pull requests they open.

I also do not consider every human interaction to be overhead. Time spent understanding a technical concept, exploring a new idea or challenging an important decision can be some of the most valuable time spent on a project.

The objective is not to remove the human from software engineering. It is to make human involvement more meaningful.

---

<small>From the [ATRIO README](https://github.com/ori-atary/atrio/blob/ef68c9d3520669df3acfa46047ccbd47c235f08c/README.md), December 12, 2026. The authority table and the paragraph under it follow [the Standard](../../standard/) as of version 2.8, December 22, 2026.</small>
