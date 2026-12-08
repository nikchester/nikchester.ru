---
title: HH Auto-Apply (hh-applicant-tool-gui)
priority: supporting
url: https://github.com/nikchester/hh-applicant-tool-gui
caseUrl: /en/cases/hh-applicant-tool-gui/
stack: Python, Tkinter, PyInstaller, Inno Setup, GitHub Actions, OpenAI-compatible API
---

**Problem:** applying on hh.ru by hand is slow, and fully automatic replies are risky.

**Action:** built a Windows GUI fork of hh-applicant-tool: an AI writes the cover letter, by default a human confirms every letter, and a one-file installer ships with signed auto-update.

**Result:** a released Windows app with a first-run wizard, free AI providers and tag-driven CI releases.
