---
title: "Call Reporter — local transcription and meeting reports"
priority: primary
order: 2
url: https://github.com/nikchester/call-reporter
caseUrl: /en/cases/call-reporter/
stack: Python, FFmpeg, Whisper, Claude
---

**Problem:** capturing decisions and action items after a meeting can mean replaying the recording.

**Action:** built a Python command-line tool. FFmpeg extracts the audio, Whisper transcribes it locally, and Claude writes a Markdown report.

**Result:** the tool saves both the report and the transcript. You can generate another report from the saved transcript without transcribing the recording again.
