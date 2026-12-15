---
title: "Restored a CRM after a cyberattack on Beget"
summary: The Bitrix24 server went offline after the cyberattack. I set up a new server in Yandex Cloud and restored the portal from backup in 34 minutes.
relatedWorkSlug: portal-restore
stack: restic, rsync, systemd, Percona Server, Terraform, Ansible, Yandex Cloud, Bitrix24, Proxmox
---

After a cyberattack on Beget, the client's server went offline. It held the entire Bitrix24 portal: deals, customer messages, and tasks. The 2 November backup was on a separate server, and a restore check confirmed the database could be recovered.

I provisioned a new Yandex Cloud server with Terraform and configured it with Ansible. During the transfer, the backup server's network card failed. I diagnosed the fault from a console photo and restored the connection.

Restoring the database and 5.4 GB of files took 34 minutes. We moved the domain to the new server the same day.

```text
client server at Beget
  -> nightly backup of database and files (pull, 01:00)
  -> backup server outside Beget, restic
  -> weekly restore check
  -> new server in Yandex Cloud (Terraform, Ansible)
  -> restored portal
```

<figure>
  <img src="/assets/cases/img/portal-restore/backups-verify.webp" width="1600" height="649" loading="lazy" alt="Backup server output: last snapshots, the connection failure on 3 November and the successful check on 8 November">
  <figcaption>Backup server: last snapshots of 2 November, the failed connection to the client server on 3 November and the weekly check on 8 November - OK, 1768 tables. The log is in Russian.</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/portal-restore/yandex-cloud-vm.webp" width="1430" height="355" loading="lazy" alt="Yandex Cloud console: the new server with the label managed-by terraform">
  <figcaption>Yandex Cloud: the new server is created by Terraform, see the label managed-by: terraform.</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/portal-restore/nic-hang-photo.webp" width="760" height="367" loading="lazy" alt="Console photo of the office server: Detected Hardware Unit Hang errors">
  <figcaption>Console photo of the office backup server: the network card hangs under load (Detected Hardware Unit Hang).</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/portal-restore/nic-fix.webp" width="1600" height="569" loading="lazy" alt="Terminal: hardware packet offload is off, the speed is 1000 Mb/s">
  <figcaption>The fix is permanent: hardware packet offload is off, the speed is 1000 Mb/s again, no new failures.</figcaption>
</figure>
