---
title: "Восстановил CRM после кибератаки на Beget"
summary: После кибератаки сервер с Битрикс24 стал недоступен. Я развернул новый сервер в Yandex Cloud и восстановил портал из резервной копии за 34 минуты.
relatedWorkSlug: portal-restore
stack: restic, rsync, systemd, Percona Server, Terraform, Ansible, Yandex Cloud, Битрикс24, Proxmox
---

После кибератаки на Beget сервер клиента пропал из сети. На нём был весь Битрикс24: сделки, переписка с клиентами и задачи. Копия от 2 ноября осталась на отдельном сервере, а проверка подтвердила, что база восстанавливается.

Я поднял новый сервер в Yandex Cloud через Terraform и настроил его через Ansible. Во время переноса отказала сетевая карта сервера с копиями. Я нашёл причину по фото консоли и восстановил связь.

Восстановление базы и 5,4 ГБ файлов заняло 34 минуты. В тот же день домен переключили на новый сервер.

```text
сервер клиента у Beget
  -> ночная копия базы и файлов в 01:00
  -> отдельный сервер с копиями вне Beget (restic)
  -> проверка восстановления раз в неделю
  -> новый сервер в Yandex Cloud (Terraform, Ansible)
  -> восстановленный портал
```

<figure>
  <img src="/assets/cases/img/portal-restore/backups-verify.webp" width="1600" height="649" loading="lazy" alt="Журнал резервного копирования: последние снимки, ошибка подключения 3 ноября и успешная проверка 8 ноября">
  <figcaption>Последняя копия от 2 ноября. После ошибки подключения 3 ноября проверка 8 ноября подтвердила восстановление всех 1768 таблиц.</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/portal-restore/yandex-cloud-vm.webp" width="1430" height="355" loading="lazy" alt="Консоль Yandex Cloud: новый сервер с меткой managed-by terraform">
  <figcaption>Yandex Cloud: новый сервер создан Terraform, это видно по метке managed-by: terraform.</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/portal-restore/nic-hang-photo.webp" width="760" height="367" loading="lazy" alt="Фото консоли офисного сервера: ошибки Detected Hardware Unit Hang">
  <figcaption>Фото с консоли офисного сервера бэкапов: сетевая карта зависает под нагрузкой (Detected Hardware Unit Hang).</figcaption>
</figure>

<figure>
  <img src="/assets/cases/img/portal-restore/nic-fix.webp" width="1600" height="569" loading="lazy" alt="Терминал: аппаратная разбивка пакетов выключена, скорость 1000 Мбит/с">
  <figcaption>Исправление закреплено: аппаратная разбивка пакетов выключена, скорость снова 1000 Мбит/с, новых сбоев нет.</figcaption>
</figure>
