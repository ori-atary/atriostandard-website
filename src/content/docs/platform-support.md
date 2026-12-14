---
title: "Platform support and limitations"
description: "Where ATRIO runs today, what it does not do, and what comes next."
---

ATRIO is an experimental engineering project. This page says plainly what works today, where, and what does not.

## Platform support

| Platform | Installer | Roles in real use | Status |
| --- | --- | --- | --- |
| Windows 11 with Git for Windows | Tested | Yes | Reference platform, fully tested |
| Linux (WSL) | Installer and its tests pass | Not yet | Partly tested |
| macOS | Untested | Not yet | Not yet supported |

Other operating systems and agent environments should not be considered supported until their installation and runtime behaviours have been verified. Linux and macOS support is the next milestone.

## Harnesses

Claude Code is the reference implementation, and the only harness ATRIO runs on today. The methodology is not meant to depend on one model or provider, but a compatible environment must provide the capabilities listed in [Governance and assurance](../how-it-works/governance/#the-standard-and-its-implementation).

## Known limitations

ATRIO is an experimental engineering project.

There are several important limitations to understand before adopting it.

### Security boundaries

The reference implementation's guards are intended to prevent unwanted agent behaviour and operational mistakes.

They are not a sandbox or a security boundary against a determined agent.

Depending on the environment, agents may share an operating-system identity, Git credentials and access to powerful shell commands.

Do not treat role separation alone as security isolation. Sensitive environments require appropriate independent security controls.

### Persistence

The organisation is designed to survive context compaction and recover from interruptions, but this does not establish guaranteed uninterrupted operation.

Successful recovery depends on the harness, installed hooks, durable state and the circumstances of an interruption.

### Spending

The standard defines delegated budgets, spending measurements, escalation and stopping conditions.

The current interactive reference environment does not provide a mechanically enforced spending ceiling.

A budget policy should not be mistaken for a hard financial limit.

### Model and harness compatibility

The reference implementation relies on particular Claude Code behaviours.

These behaviours can change between versions. Compatibility assumptions must be revalidated after relevant upgrades.

Verified observations and unresolved questions are maintained in [Harness facts](https://github.com/ori-atary/atrio/blob/main/docs/harness-facts.md) in the ATRIO repository.

### Installation and platform support

The installer runs on Windows and on Linux. Windows 11 is the only platform with full tests and real use. On Linux in WSL, the installer and its tests pass, but no role has been run there. macOS is untested.

The installation profile is created from an example and still has to be completed by hand. A fully guided first-time installation and broader platform support remain areas for improvement.

Other operating systems and agent environments should not be considered supported until their installation and runtime behaviours have been verified.

### Empirical validation

ATRIO originated from practical experimentation, but its effectiveness, economics and reliability require further measurement and independent validation.

I do not currently claim that it is universally faster, cheaper or more reliable than alternative agentic development approaches.

## Project status and roadmap

Version 2.4 of the operating standard is the current baseline.

The organisational philosophy is established. My intention is to evolve it based on practical experience and observed failures rather than continuously adding rules for hypothetical problems.

### Available

- [x] Canonical ATRIO operating standard.
- [x] `/atrio` organisation setup and audit skill.
- [x] `/compaction-roleopt` lifecycle management skill.
- [x] Context gauge implementation and tests.
- [x] Tool-call guards for roles and sub-agents, with their tests.
- [x] Installer for Windows and Linux: links the skills, creates the installation profile and uninstalls.
- [x] Migration from a CEO-Trio installation.
- [x] Harness behaviour documentation.
- [x] Session ownership and seat documentation.
- [x] Adoption, migration and architecture documentation.

### Next

- [ ] Simplify first-time installation and profile configuration.
- [ ] Validate the complete installation process in a clean environment.
- [ ] Strengthen and verify applicable enforcement mechanisms.
- [ ] Expand end-to-end persistence and recovery testing.
- [ ] Provide a reproducible demonstration project.
- [ ] Publish operational measurements and real-world case studies.
- [ ] Learn from independent adoption and community feedback.
- [ ] Evaluate additional operating systems and agent environments.

The presence of an implementation or test suite does not mean every relevant capability has been independently verified.

## Roadmap: planned, not built

None of these exists yet. They are listed so you know where ATRIO is heading, not as promises with dates.

**Being worked on now**

- A fix that keeps each role's guard on after a session is resumed.
- Research into running on Linux and macOS, and into packaging ATRIO as a plugin.

**Planned**

- ATRIO working end to end on Linux and macOS, with a public support matrix. macOS will be shown through CI runners.
- ATRIO as a Claude Code plugin. There is no plugin today; install from the repository as in [Getting started](../getting-started/).
- Tagged releases with readable release notes.
- A public facts page in the repository: install commands, prerequisites, platforms and limitations in one place.
- A benchmark. None has been run yet.
- Several team leads in one organisation.
- A canon of principles for each role.
- A knowledge home for the Architect.
- A "Lead trio" for companies.
- Support for Codex, OpenCode and other harnesses.

---

<small>Known limitations and project status are from the [ATRIO README](https://github.com/ori-atary/atrio/blob/5500af7efb7190fd4ac720538e2515fc83208f95/README.md), December 14, 2026.</small>
