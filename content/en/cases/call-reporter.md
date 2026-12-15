---
title: "Call Reporter — local transcription and meeting reports"
summary: I built a Python tool that turns a meeting recording into a timestamped transcript and a Markdown report.
relatedWorkSlug: call-reporter
stack: Python, FFmpeg, Whisper, Claude
---

I wrote Call Reporter in Python to pull decisions and tasks out of meeting recordings. FFmpeg extracts the audio, and Whisper transcribes it locally and saves a timestamped transcript.

Claude receives the transcript and writes a Markdown report with decisions, tasks, open questions, and any deadlines mentioned. The original recording stays on the computer.

To regenerate the report, the tool reuses the saved transcript. It does not transcribe the audio again.

[Call Reporter source code on GitHub](https://github.com/nikchester/call-reporter)
