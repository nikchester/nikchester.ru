---
title: An AI agent team for software delivery
summary: Six agents in Paperclip coordinate work, verify changes, and prepare releases. The owner sets priorities and makes decisions on risky production changes.
relatedWorkSlug: paperclip-agent-team
stack: Paperclip, GitHub, GitHub Actions, GitHub CLI, Excalidraw
---

The agents could prepare changes, but work stalled until I ran checks or merged the code. I assigned six agents distinct responsibilities in Paperclip, including implementation, acceptance testing, and code review.

The team ships routine updates after tests and code review. For a risky change, I get one request explaining what changes, what could go wrong, and how to roll back.

On a pilot infrastructure change, the reviewer published an approval from a separate GitHub account. GitHub recorded it against the exact commit that was reviewed.

<figure>
  <a href="/assets/cases/img/paperclip-agent-team/architecture-en.webp">
    <img src="/assets/cases/img/paperclip-agent-team/architecture-en.webp" width="2320" height="2525" loading="lazy" alt="Paperclip architecture: the owner, the orchestrator, six agent roles, and separate GitHub access paths">
  </a>
  <figcaption>Team architecture. Select the diagram to open it at full size.</figcaption>
</figure>

<figure>
  <a href="/assets/cases/img/paperclip-agent-team/pipeline-en.webp">
    <img src="/assets/cases/img/paperclip-agent-team/pipeline-en.webp" width="2320" height="2511" loading="lazy" alt="Paperclip delivery pipeline: task, pull request, QA, CI, review, fixes, merge, and deployment with a separate decision for risk">
  </a>
  <figcaption>Delivery pipeline from task to deployment. Select the diagram to open it at full size.</figcaption>
</figure>
