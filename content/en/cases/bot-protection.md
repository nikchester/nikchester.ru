---
title: "Bot protection and a night hosting outage"
summary: I restored access to receipt checks for customers. Later, monitoring caught an overnight outage at the hosting provider.
relatedWorkSlug: anti-flood-mitigation
stack: Docker, Ansible, nginx, fail2ban, nftables, Prometheus, Grafana
---

The receipt checker bought a fixed number of daily checks from an external provider. Bots used them up, leaving customers with errors until the next day.

I reviewed the request logs and put a CAPTCHA, rate limits, and a queue in front of the paid check. Customers could check receipts again. I moved the server configuration into Ansible so I could build a test environment from the same code.

## Overnight outage on 2 November 2026

At 02:41 Moscow time, the site stopped responding. Five minutes later, monitoring alerted the team. I checked the domain and tested access from several countries. Both the hosting provider's DNS and servers were down.

The domain, DNS, and server depended on one provider. After investigating, I proposed moving DNS, backups, and a standby server to independent providers.
