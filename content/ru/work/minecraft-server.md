---
title: Инфраструктура сервера Minecraft
priority: primary
url: https://github.com/nikchester/minecraft-server
caseUrl: /ru/cases/minecraft-server/
stack: Debian, Paper, Ansible, GitHub Actions, restic, rclone, Google Drive, Telegram, Healthchecks.io
---

**Проблема:** сбой при обновлении мог повредить игровой мир. Нужны резервные копии и уведомления о сбоях.

**Действие:** настроил сервер через Ansible. GitHub Actions выпускает обновление только после сохранения резервной копии в Google Drive. Уведомления приходят в Telegram.

**Результат:** настройка, обновление и резервное копирование автоматизированы. На рабочем сервере проверил восстановление из реальной копии.
