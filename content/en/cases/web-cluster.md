---
title: Web Cluster Operations
summary: "Archived project: automated maintenance for a platform hosting 170 landing pages."
relatedWorkSlug: hestiacp-automation
stack: Nginx/HAProxy, HestiaCP, WordPress/PHP-FPM, MySQL/MariaDB, DNS, Bash, Ansible, WP-CLI, Object Storage
---

The platform hosted 170 landing pages. Moving a site meant repeating the same manual steps: configuring the domain, issuing a certificate, and checking permissions and backups.

I moved repeatable operations into Bash and Ansible. I also turned the recovery process into a standard set of commands and documented how to run them.

Routine migrations became faster and more predictable. The same steps could be run from code for the next site.

```text
request path
  -> edge routing / reverse proxy
  -> web platform services
  -> database and storage layer
  -> backup and restore workflow

operations path
  -> scripted provisioning
  -> SSL / DNS / migration tasks
  -> permissions and cache maintenance
  -> backup checks and recovery runbooks
```
