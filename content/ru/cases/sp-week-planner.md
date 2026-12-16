---
title: "Week Planner — плагин Super Productivity"
summary: Разработал плагин, чтобы распределять задачи по неделям, сверять нагрузку с лимитами и вести работу на канбан-доске.
relatedWorkSlug: sp-week-planner
stack: JavaScript, HTML, Super Productivity Plugin API
---

Список задач показывает, что нужно сделать. Чтобы увидеть, сколько работы помещается в неделю, я написал Week Planner для Super Productivity.

Переношу задачи из общего списка в нужную неделю и вижу, где оценка часов превышает лимит категории.

<figure>
  <img src="/assets/cases/week-planner/ru-week-dark.webp" alt="План недели с категориями, оценками задач и лимитами времени" width="1400" height="815">
  <figcaption>Пример: на учёбу запланировано 9 часов при лимите 8. Плагин показывает превышение в плане недели.</figcaption>
</figure>

На канбан-доске слежу за задачами текущей недели. Когда переношу карточку в «Готово», плагин завершает задачу и в Super Productivity.

<figure>
  <img src="/assets/cases/week-planner/ru-kanban.webp" alt="Канбан-доска с колонками «Сделать», «В работе» и «Готово»" width="1400" height="552" loading="lazy">
  <figcaption>Те же демонстрационные задачи на канбан-доске.</figcaption>
</figure>

План синхронизируется между устройствами. Основные операции с задачами проверяют тесты.

[Исходный код Week Planner на GitHub](https://github.com/nikchester/sp-week-planner)
