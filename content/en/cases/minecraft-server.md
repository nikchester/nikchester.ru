---
title: Minecraft Server Infrastructure
summary: Production-like infrastructure for a private Minecraft server.
relatedWorkSlug: minecraft-server
stack: Debian, Paper, Ansible, GitHub Actions, restic, rclone, Google Drive, Telegram, Healthchecks.io, AuthMeReloaded, CoreProtect
---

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

## Context

A private Minecraft server for friends still needed real operational discipline: safe deploys, backups that actually restore, and alerts when something breaks, without infrastructure the project didn't need.

## Constraints

No Docker or Kubernetes, no public RCON, and no secrets, worlds, or backups in Git. A failed pre-deploy backup blocks the deploy. Player identities, whitelist contents, the VPS address, and exact file paths are not part of the public case.

## Architecture Summary

A single Debian VPS runs Paper as a native systemd service, with AuthMeReloaded for login and CoreProtect for rollback logging. Ansible provisions the host; GitHub Actions validates and deploys. Backups run through restic and rclone to Google Drive, with Telegram and Healthchecks.io covering monitoring and alerting.

## Actions

- Built Ansible playbooks that provision the VPS and configure the Paper service end to end.
- Built a GitHub Actions pipeline that validates, provisions, and deploys, gated on a successful pre-deploy backup.
- Set up restic and rclone backups, now to Google Drive, and exercised a full restore against a real snapshot.
- Added Telegram and Healthchecks.io alerting, including a direct alert on backup failure.
- Added release management that prunes old releases while protecting the current and previous release.

## Results

- Backups run every 6 hours (00, 06, 12, 18). 30 daily and 6 monthly snapshots are kept.
- The full pipeline, provision, deploy, backup, and verify, runs end to end without manual steps.
- The project has been running since September 2026 (155 commits as of 21 November 2026).
- A real restore was tested and confirmed to preserve player accounts and the whitelist.
- Failures reach a person directly instead of failing silently.
- Deploys cannot proceed on a failed backup, removing a class of data-loss risk.

## More

- [Repository on GitHub: nikchester/minecraft-server](https://github.com/nikchester/minecraft-server)

## Safety Note

This case intentionally omits the VPS address, player identities and whitelist contents, secret names and values, and exact file paths.
