---
title: HH Auto-Apply, a Windows app for job applications
summary: A Windows GUI fork of hh-applicant-tool. An AI writes the cover letter, and by default a person reads and confirms every one before it is sent.
relatedWorkSlug: hh-applicant-tool-gui
stack: Python, Tkinter, PyInstaller, Inno Setup, GitHub Actions, OpenAI-compatible API, ChatMock, Windows
---

```text
search on hh.ru
  -> AI writes the letter
  -> person reads: send, skip, rewrite or edit
  -> application sent
  -> captcha is typed by the person
```

## Problem

Applying on hh.ru by hand is slow. Fully automatic replies are risky: HH can block an account for automation, and an unread AI letter can go to an employer.

## Original and fork

The project started on 17.10.2026 as a fork of the console tool [s3rgeym/hh-applicant-tool](https://github.com/s3rgeym/hh-applicant-tool). Vacancy search, the HH API and sending applications were already in the original and remain its author's work, so the app was not written from scratch. The fork adds the interface, an installer, auto-update and safety rules: the person types the captcha, and nothing is written to the HH blacklist.

## What I did

- Built a Windows window "HH Auto-Apply": setup, resume and search, applications.
- Every letter is shown with its vacancy and the model that wrote it. The person sends it, skips it, asks the AI to rewrite it or edits it.
- Auto-apply without review is a separate collapsed mode: a limit of successful applications, a pause and a separate warning confirmation.
- The captcha is typed by the person in a separate window. The app does not solve or bypass it.
- A first-run wizard in three steps: HH login, AI provider, resume and search.
- AI providers: ChatGPT through a local gateway, any OpenAI-compatible API, or a local model. With free API keys the app picks and switches models itself.
- Keys are stored in Windows Credential Manager, not in files or logs.
- One installer with Python included. Releases are built by CI from a version tag, with a CHANGELOG section. Auto-update checks the release signature.
- Beta versions go out as pre-releases through an opt-in update channel.

## Result

- A released Windows app: the latest stable version is 0.6.1, the 0.7.0 beta is in testing.
- Process: tasks in GitHub issues, a branch from `dev`, a pull request and review by another agent.
- CI on GitHub Actions (`windows-latest`) runs offline tests. Live search and applications on a real HH profile are checked by hand.

## How it looks

The screenshots are taken on a throwaway profile with a made-up vacancy and resume. The interface is in Russian.

<figure>
  <img src="/assets/cases/img/hh-applicant-tool-gui/main.webp" width="1475" height="1025" loading="lazy" alt="Main window: resume and search block, applications block, start hints">
  <figcaption>Main window: resume and search on the left, applications below, preview first.</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/hh-applicant-tool-gui/review.webp" width="1475" height="1025" loading="lazy" alt="Letter review: vacancy, AI letter, send, skip and rewrite buttons">
  <figcaption>Letter review: the vacancy, the letter and the model. Send, skip, rewrite or edit.</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/hh-applicant-tool-gui/wizard.webp" width="1475" height="1025" loading="lazy" alt="First-run wizard, step 2 of 3: AI provider">
  <figcaption>First-run wizard, step "AI provider".</figcaption>
</figure>

## More

- [Repository on GitHub: nikchester/hh-applicant-tool-gui](https://github.com/nikchester/hh-applicant-tool-gui)
- [Latest release](https://github.com/nikchester/hh-applicant-tool-gui/releases/latest)
- [Original: s3rgeym/hh-applicant-tool](https://github.com/s3rgeym/hh-applicant-tool)
