---
title: "The work cycle and the board"
description: "Where work comes from and where it goes: one ranked backlog, an item's path from finding to acceptance, work in progress, milestones, and the board's records with one writer each."
---

*This page summarises [the Standard](../../standard/), sections 13 and 14.*

A brief is one step in a longer cycle. Ideas, requests and findings go into one backlog. The CTO ranks it, turns the next item into a brief, and accepts or sends back what comes out. The board holds every step of that cycle as a written record, so the cycle survives a lost message or a compacted window.

## One backlog, four levels

The CTO keeps one backlog for the project and ranks every item on it:

| Level | Meaning |
| --- | --- |
| **P0** | Nothing else starts before it. |
| **P1** | Next. |
| **P2** | When no P0 or P1 item can move. |
| **P3** | Kept, not planned. |

The project profile says what puts an item at each level in that project.

## An item's path

Each step moves one record, written by its one writer:

| Step | Record | Writer |
| --- | --- | --- |
| Found or asked for | the finder's own file, then a line in the backlog | the finder, then the CTO |
| Ranked | the backlog: level and size | CTO |
| Briefed | the brief, with its estimate; the backlog cites it | CTO |
| In flight, blocked, held, merged | the brief's lane file | Team Lead |
| Accepted, or sent back with what is missing | the brief's last part; the backlog cites it | CTO |

No role turns its own findings into new work. A finding goes to the backlog, and the CTO ranks it.

## Work in progress

- Each Team Lead holds **one brief at a time**. It takes the next when its brief reaches engineering acceptance, or when every lane of it waits on someone else.
- Two briefs run side by side only when the CTO says so, and the CTO says so only when they share no code path.
- Inside a brief, lanes run side by side when they share no file. Merges are serial.

## Ranking again

The CTO ranks again at each acceptance, when a P0 finding arrives, and when you change direction. At each milestone it reads every item that has no brief: each is kept with its reason, joined to another, or dropped. Items never pile up.

## Milestones and focus

You set the milestones. A milestone names the items that make it, and when the last one is accepted, the CTO brings you the milestone with its evidence for your acceptance.

The organisation builds the items the milestone needs. A brief names the outcome it serves. Work outside a brief's Definition of Done is a finding for ranking, never built on the way, and each accepted item's measured cost corrects the next estimate.

## The board

The board is the organisation's written record. Its rules:

1. **One writer per record, at its own act.** The CTO writes the backlog: an item's rank, its brief, its acceptance or drop. The Team Lead writes each lane's state in the brief's lane file. Neither copies the other; each cites by id.
2. **Every id has one issuer.** The CTO issues item and brief ids. Each sender numbers its own messages.
3. **A ruling is recorded by its maker, in its own file, before it is sent,** and names what it supersedes. You have no file of your own: the CTO records your words, with their time, before any role acts on them.
4. **A finding is recorded in its finder's file** and pointed to; the CTO lists it for ranking.
5. **Records are corrected forward; snapshots are rewritten.**
6. **Your page** is about 60 lines, kept by the CTO: the milestone and what remains to it, what is blocked, the decisions waiting for you with recommendations, the risks, spend against the grant, and when it was last refreshed. It cites ids and restates nothing.
7. **A cap is held by a check the project runs,** at each role's boot and in CI where there is one.

`/atrio` sets up this board in a project: the backlog, your page, the project's charter, the folders for briefs, reviews and decisions, a state file for each role, and the templates for the records that pass between the roles. It has run in scratch and practice projects; no real project has been set up by it yet. See [Briefs, messages and handoffs](../handoffs/) and [Adopting ATRIO](../../docs/adopting/).

<small>Summarised from [the Standard](../../standard/) as of version 2.8, December 22, 2026. The Standard is the text that binds.</small>
