---
title: "Call Reporter — local transcription and meeting reports"
summary: I built a Python tool that turns a meeting recording into a timestamped transcript and a Markdown report.
relatedWorkSlug: call-reporter
stack: Python, FFmpeg, Whisper, Claude
---

## What I built

1. FFmpeg extracts audio from the recording.
2. Whisper transcribes speech on the computer. The tool saves timestamped transcripts in TXT and JSON.
3. Claude writes a report from the transcript text. The video and audio stay on the computer.

## Result

The report includes a summary, decisions, action items, any owners and deadlines mentioned, and open questions. To regenerate the report, the tool reuses the saved transcript.

[Call Reporter source code on GitHub](https://github.com/nikchester/call-reporter)
