---
title: An AI agent team for software delivery
summary: Six agents in Paperclip coordinate work, verify changes, and prepare releases. The owner sets priorities and makes decisions on risky production changes.
relatedWorkSlug: paperclip-agent-team
stack: Paperclip, GitHub, GitHub Actions, GitHub CLI, Excalidraw
---

## The problem

The team could prepare changes, but often waited for the owner to review them, run checks, or merge them. I assigned those responsibilities to distinct agents and defined when the team needs a human decision.

## Team architecture

Paperclip records tasks, agent runs, and decision requests. The Manager assigns work and resolves blockers. The Architect clarifies requirements. The Developer and Engineer implement application and infrastructure changes. QA checks acceptance criteria. The Reviewer examines the diff and publishes a decision in GitHub.

The team can read private repositories. The Reviewer publishes reviews under a separate GitHub identity so the pull request author and reviewer have distinct identities.

<figure>
  <a href="/assets/cases/img/paperclip-agent-team/architecture-en.webp">
    <img src="/assets/cases/img/paperclip-agent-team/architecture-en.webp" width="2320" height="2525" loading="lazy" alt="Paperclip architecture: the owner, the orchestrator, six agent roles, and separate GitHub access paths">
  </a>
  <figcaption>Team architecture. Select the diagram to open it at full size.</figcaption>
</figure>

## From task to release

1. The assignee opens a pull request and runs checks. QA checks requirements, and the Reviewer reviews the change and records approval for a specific commit.
2. If a check fails, the assignee fixes the issue. Merging to the main branch requires passing CI checks and approval from the Reviewer.
3. Before deployment, the Manager assesses risk and checks the rollback plan. If merging triggers deployment automatically, the team makes the risk decision before merging.
4. The team handles routine releases. For a risky change, the owner receives one request with the proposed change, the risk, the rollback plan, and the pull request link.

<figure>
  <a href="/assets/cases/img/paperclip-agent-team/pipeline-en.webp">
    <img src="/assets/cases/img/paperclip-agent-team/pipeline-en.webp" width="2320" height="2511" loading="lazy" alt="Paperclip delivery pipeline: task, pull request, QA, CI, review, fixes, merge, and deployment with a separate decision for risk">
  </a>
  <figcaption>Delivery pipeline from task to deployment. Select the diagram to open it at full size.</figcaption>
</figure>

## What I verified

On a pilot infrastructure pull request, the Reviewer examined the change and published formal approval. GitHub recorded it under the separate identity on the same commit the Reviewer examined.
