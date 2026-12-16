---
title: Minecraft Server Infrastructure
summary: Production-like infrastructure for a private Minecraft server.
relatedWorkSlug: minecraft-server
stack: Debian, Paper, Ansible, GitHub Actions, restic, rclone, Google Drive, Telegram, Healthchecks.io, AuthMeReloaded, CoreProtect
---

I set up a Minecraft server for friends. Before each update, the question was whether we could get the world back if something went wrong.

Ansible configures the server. GitHub Actions deploys an update only after a successful backup. If the backup fails, the deployment stops and Telegram sends an alert.

I restored the server from a real backup and confirmed that player accounts and the access list were intact. The whole process from provisioning to deployment runs without manual steps.

```mermaid
flowchart LR
    subgraph CICD [CI/CD]
        GHA[GitHub Actions] --> ANS[Ansible]
    end

    ANS --> VPS[Debian VPS]

    subgraph Runtime
        VPS --> SVC[systemd minecraft.service]
        SVC --> PAPER[Paper server]
        PAPER --> AUTH[AuthMeReloaded]
        PAPER --> CP[CoreProtect]
    end

    subgraph Network
        VPS --> FW[Firewall - SSH and game port only]
        FW --> RCON[RCON - localhost only]
    end

    subgraph Monitoring
        VPS --> TG[Telegram alerts]
        VPS --> HC[Healthchecks.io]
    end

    subgraph "Backup and recovery"
        GHA --> GATE[Pre-deploy backup gate]
        GATE --> RESTIC[restic snapshot]
        RESTIC --> RCLONE[rclone]
        RCLONE --> GDRIVE[Google Drive]
    end
```

[Repository on GitHub: nikchester/minecraft-server](https://github.com/nikchester/minecraft-server)
