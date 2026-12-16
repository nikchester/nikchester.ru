---
title: Инфраструктура для сервера Minecraft
summary: Настроил обновления и проверил восстановление сервера Minecraft из резервной копии.
relatedWorkSlug: minecraft-server
stack: Debian, Paper, Ansible, GitHub Actions, restic, rclone, Google Drive, Telegram, Healthchecks.io, AuthMeReloaded, CoreProtect
---

Я настроил Minecraft-сервер для друзей. Главный вопрос перед обновлением: сможем ли мы вернуть мир, если что-то пойдёт не так?

Ansible настраивает сервер, а GitHub Actions выпускает обновление только после успешной резервной копии. Если копия не создаётся, обновление останавливается, и в Telegram приходит уведомление.

Я восстановил сервер из реальной копии и проверил, что учётные записи игроков и список доступа сохранились. Весь цикл от настройки до выпуска проходит без ручных шагов.

```mermaid
flowchart LR
    subgraph CICD [Выпуск обновлений]
        GHA[GitHub Actions] --> ANS[Ansible]
    end

    ANS --> VPS[Виртуальный сервер Debian]

    subgraph Runtime [Игровой сервер]
        VPS --> SVC[systemd minecraft.service]
        SVC --> PAPER[Сервер Paper]
        PAPER --> AUTH[AuthMeReloaded]
        PAPER --> CP[CoreProtect]
    end

    subgraph Network [Сеть]
        VPS --> FW[Сетевой экран — только SSH и игровой порт]
        FW --> RCON[RCON — только с самого сервера]
    end

    subgraph Monitoring [Мониторинг]
        VPS --> TG[Уведомления в Telegram]
        VPS --> HC[Healthchecks.io]
    end

    subgraph Backup [Резервное копирование и восстановление]
        GHA --> GATE[Проверка копии перед обновлением]
        GATE --> RESTIC[Снимок restic]
        RESTIC --> RCLONE[rclone]
        RCLONE --> GDRIVE[Google Drive]
    end
```

[Репозиторий на GitHub: nikchester/minecraft-server](https://github.com/nikchester/minecraft-server)
