---
name: Nikita Chaturov
title: DevOps Engineer
location: Gyumri, Armenia
email: nikchester01@gmail.com
telegram: https://t.me/nikchester
github: https://github.com/nikchester
linkedin: https://www.linkedin.com/in/nikita-chaturov-8625a5281/
---

Full-time. Not open to relocation; available for occasional business travel.

Citizenship: Russia. No work permit required in Armenia (EAEU).

## Summary

DevOps Engineer. Built a full DevOps pipeline for an internal production service: GitLab CI/CD with tests, dev - staging - prod releases, automatic rollback, and monitoring. Manage infrastructure as code with Terraform on Proxmox VE and Ansible roles. Cut Yandex Cloud costs by 42%.

Since January 2024, I have run all infrastructure of a digital agency and its client projects; since January 2026, as a DevOps Engineer. I work with developers and contractors. Seeking a DevOps role focused on Linux, CI/CD, Infrastructure as Code, monitoring and observability, and incident response.

## Core Skills

- Automation, IaC, and CI/CD: Ansible, Terraform, Bash, Python, TypeScript, Git, GitLab CI/CD.
- Containers and web services: Docker, Docker Compose, Kubernetes (K3s, lab), Nginx, HAProxy, Traefik, TLS/SSL, Bitrix, WordPress.
- Monitoring, observability, and logging: Prometheus, Grafana, Alertmanager, Loki, Promtail, Zabbix, metrics exporters.
- Servers and networking: Linux, Debian, Ubuntu, Proxmox VE, Yandex Cloud, MikroTik, WireGuard, OpenVPN, DNS.
- Data and backups: MySQL/MariaDB, PostgreSQL, Redis, MinIO, Object Storage, and restore testing.
- Security and documentation: SSH keys, nftables/iptables, fail2ban, Wiki.js, diagrams, and runbooks.

## Work Experience

### Wclik, Kazan

DevOps Engineer (since 2026), System Administrator (2024-2025) | January 2024 - Present

Wclik is a digital agency: digital marketing and lead generation, web development, landing pages, and internal SaaS products. System Administrator since January 2024, DevOps Engineer since January 2026. Run all infrastructure of the company and its client projects: around 15 servers and VMs across four providers and a Proxmox VE cluster. Work with internal product developers and contractors.

#### Internal Products: Development and Full DevOps Ownership

- Developed a TypeScript service (NestJS, PostgreSQL, Redis, MinIO) and built its entire DevOps pipeline. The service runs in production for clients.
- GitLab CI/CD: linting, unit and integration tests, migration compatibility checks, and Docker images tagged by commit SHA.
- Releases flow dev - staging - prod. The deployment script runs smoke checks, takes a backup, checks health, and rolls back to the previous image. Failures and rollbacks trigger an Alertmanager alert.
- Provision staging VMs on Proxmox VE with Terraform and configure servers with Ansible roles. Prometheus, Grafana, and Alertmanager send alerts to Telegram; backups are verified by restore.
- I also own the second product (Laravel, Java, Nuxt, MySQL): CI/CD for three services, dev and prod, Ansible, and non-root containers.

#### Reliability and Incidents

- A landing-page web server failed under load. Brought up a second server, restored the sites from backup, rebuilt the first server, and set up daily backup replication between them.
- Investigated external API limit exhaustion incidents. Added request_id and IP logging, rate limiting, a request queue, SmartCaptcha, fail2ban, and nftables flood protection. The incidents stopped.
- Configured alerts for availability, HTTP status codes, certificate expiry, load, and backup failures. Revised thresholds and templates to reduce noise; maintain runbooks.

#### Infrastructure and Costs

- Cut Yandex Cloud costs by 42%. Built a 2-node Proxmox VE cluster with mirrored RAID and moved part of the services to it. Switched non-critical VMs to preemptible, backups to cold storage, and lowered guaranteed vCPU share to 20-50%.
- Upgraded the cluster nodes from Proxmox VE 8 to 9 without data loss. Closed the web interface to the internet and fixed OOM-killer issues with the GitLab VM.
- Moved GitLab, WireGuard VPN, Wiki.js, Vaultwarden, GLPI, and monitoring to the cluster. Provision VMs and LXC containers with Terraform modules.
- Removed secrets from GitLab repositories, moved server access to SSH keys, and set up MikroTik brute-force protection and IP allowlists.

#### Client Projects

- 3 Bitrix projects: servers, environments, updates, Object Storage backups, migrations, and performance tuning.
- Client web applications on Python, Laravel, Java, Node.js, and WordPress: hosting, deployment through GitLab CI/CD, and monitoring.
- 170+ landing pages: Ansible roles for HestiaCP, Nginx, and PHP-FPM; automated domains, DNS, databases, site migration, and SSL issuance. MariaDB tuning.

#### Team and Operations

- Conducted a technical interview and onboarded a new employee. Assign tasks to contractors and review their work.
- Maintain runbooks, diagrams, and Wiki.js so another engineer can take over. Administer MikroTik, a backup internet link, VPN, DNS, and FreePBX.

## Side Projects

K3s lab on Oracle Cloud: the VM and network are defined in Terraform, an idempotent Ansible playbook installs K3s and verifies the binary's SHA-256, and the API is closed to the internet and reachable through an SSH tunnel. Single-node learning cluster, no production workload. CI: terraform validate and ansible-lint. https://github.com/nikchester/k3s-oci-lab

Other public repositories: Prometheus, Grafana, and Loki monitoring deployed with Ansible - https://github.com/nikchester/grafana-prometheus-loki-ansible, a server with Ansible, GitHub Actions, restic backups, and monitoring - https://github.com/nikchester/minecraft-server, HestiaCP scripts - https://github.com/nikchester/HestiaCP_scripts.

## Education

Kazan National Research Technical University named after A. N. Tupolev - KAI. Information Systems and Technologies. Part-time studies in progress; expected graduation in 2028.

KTK KNITU. Applied Informatics, Programmer Technician. Completed secondary vocational education in 2023.

## Languages

Russian: Native. English: A2, Elementary.
