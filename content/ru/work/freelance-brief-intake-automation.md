---
title: Уведомления о заявках из почты в Telegram
priority: supporting
url: https://github.com/nikchester/kwork-jobs-parser
redditUrl: https://www.reddit.com/r/RuProgrammers/s/O6DUeSJ1W3
stack: Google Apps Script, JavaScript, Gmail API, Telegram Bot API, clasp
---

**Проблема:** релевантные фриланс-заказы легко пропустить, когда уведомления Kwork остаются в Gmail.

**Действие:** написал скрипт, который читает письма Kwork по метке Gmail, отбирает заказы по бюджету и ключевым словам и отправляет сводку в Telegram. Если Telegram ограничивает частоту запросов, скрипт повторяет отправку.

**Результат:** подходящие заказы приходят в Telegram с деталями для быстрой оценки. Обработанные письма отмечены в Gmail.
