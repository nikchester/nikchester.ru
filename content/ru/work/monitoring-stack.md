---
title: Настройка мониторинга из кода
priority: primary
url: https://github.com/nikchester/grafana-prometheus-loki-ansible
stack: Ansible, Prometheus, Grafana, Loki, Promtail, blackbox_exporter, nginx, nftables
---

**Проблема:** мониторинг не должен собираться руками на каждом сервере.

**Действие:** описал настройку Grafana, Prometheus и Loki в Ansible. Добавил внешние проверки доступности, TLS и правила сетевого экрана.

**Результат:** мониторинг можно повторить, проверить и менять через код.
