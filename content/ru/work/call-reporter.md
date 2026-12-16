---
title: "Call Reporter — локальная расшифровка и отчёты по встречам"
priority: primary
order: 2
url: https://github.com/nikchester/call-reporter
caseUrl: /ru/cases/call-reporter/
stack: Python, FFmpeg, Whisper, Claude
---

**Проблема:** чтобы собрать решения и задачи после встречи, приходится пересматривать запись.

**Действие:** создал утилиту командной строки на Python. FFmpeg извлекает аудио, Whisper распознаёт речь локально, а Claude составляет отчёт в Markdown.

**Результат:** утилита сохраняет отчёт и расшифровку. Из сохранённой расшифровки можно заново собрать отчёт без повторного распознавания.
