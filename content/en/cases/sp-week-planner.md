---
title: "Week Planner — a Super Productivity plugin"
summary: I built a plugin to assign tasks to weeks, compare workload with hour limits, and track progress on a kanban board.
relatedWorkSlug: sp-week-planner
stack: JavaScript, HTML, Super Productivity Plugin API
---

A task list tells me what needs doing. I built Week Planner for Super Productivity to see how much of that work fits into a week.

I assign tasks to a week and see when the estimated hours exceed a category's limit.

<figure>
  <img src="/assets/cases/week-planner/en-week-dark.webp" alt="Weekly plan with task categories, estimates, and time limits" width="1400" height="815">
  <figcaption>In this example, university tasks add up to 9 hours against an 8-hour limit. The plugin flags the overrun in the weekly plan.</figcaption>
</figure>

I track the current week's tasks on a kanban board. Moving a card to Done also completes the task in Super Productivity.

<figure>
  <img src="/assets/cases/week-planner/en-kanban.webp" alt="Kanban board with To do, In progress, and Done columns" width="1400" height="552" loading="lazy">
  <figcaption>The same demo tasks on the kanban board.</figcaption>
</figure>

The plan syncs across devices. Tests cover the main task operations.

[Week Planner source code on GitHub](https://github.com/nikchester/sp-week-planner)
