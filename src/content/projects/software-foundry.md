---
figure: software-foundry
specs:
  - { label: Kind, value: Agent skill }
  - { label: Needs, value: At least two model providers with agent CLIs }
  - { label: Runs agents with, value: Orca }
  - { label: Tracker, value: An issue tracker agents can write to }
  - { label: Debate board, value: Python 3 script }
  - { label: Phases, value: "10" }
steps:
  - Clone the repository into your agent's skills directory, for example ~/.claude/skills/software-foundry.
  - Make sure you have at least two model providers with agent CLIs, Orca, an issue tracker and a Git remote.
  - Ask your agent for a software foundry build.
  - Settle the design with the orchestrator, then let the debate challenge the plan.
  - Review the thread work, which a provider other than the builder checks.
---

## What it is

An agent skill for building a feature or a whole project with agents from several model providers.

One orchestrator designs with you and writes the contracts.

Cheap workers then build in parallel under per-thread masters, and each thread is reviewed by a provider that did not build it.

## Why

Debate and review always come from a provider other than the author's.

A panel of debaters from the other providers, each with a different persona, challenges the plan before any code exists.

Review uses evidence from the running product, so a thread is judged on what runs, not on what was claimed.

## How it works

The design session sets the scale of the job: feature, product area or application. That decides how much of each phase runs.

The phases are preflight, design session, spike, contracts spec, debate, plan, skeleton, build, review and finish.

Two ideas shape it. The first: prove it on the target before you scale it.

A thin slice of every risky integration runs where the product will really be used, before the parallel build starts.

The second: a different provider always checks the work.

## Status

Early. I drafted the skill from one full run, and it has not yet been run end to end in its current form.
