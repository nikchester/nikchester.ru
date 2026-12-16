---
title: Команда ИИ-агентов для разработки и DevOps
summary: Шесть агентов в Paperclip ведут задачи, проверяют изменения и готовят релизы. Владелец задаёт приоритеты и принимает решения по рискованным изменениям в проде.
relatedWorkSlug: paperclip-agent-team
stack: Paperclip, GitHub, GitHub Actions, GitHub CLI, Excalidraw
---

Агенты готовили изменения, но работа останавливалась, пока я не запускал проверки или не объединял код. Я разделил обязанности между шестью агентами в Paperclip: одни готовят изменение, другие проверяют требования и код.

Обычное обновление команда выпускает после тестов и проверки кода. Если изменение рискованное, я получаю один запрос: что меняется, чем это грозит и как вернуть предыдущую версию.

На пробном изменении инфраструктуры проверяющий опубликовал одобрение в GitHub с отдельной учётной записи. GitHub сохранил его для той версии кода, которую проверили.

<figure>
  <a href="/assets/cases/img/paperclip-agent-team/architecture-ru.webp">
    <img src="/assets/cases/img/paperclip-agent-team/architecture-ru.webp" width="2320" height="2525" loading="lazy" alt="Архитектура Paperclip: владелец, оркестратор, шесть ролей и разделение доступа к GitHub">
  </a>
  <figcaption>Архитектура команды. Нажмите на схему, чтобы открыть её в полном размере.</figcaption>
</figure>

<figure>
  <a href="/assets/cases/img/paperclip-agent-team/pipeline-ru.webp">
    <img src="/assets/cases/img/paperclip-agent-team/pipeline-ru.webp" width="2320" height="2511" loading="lazy" alt="Пайплайн Paperclip: задача, pull request, QA и CI, ревью, исправления, слияние и выкладка с отдельным решением для риска">
  </a>
  <figcaption>Путь изменения от задачи до выкладки. Нажмите на схему, чтобы открыть её в полном размере.</figcaption>
</figure>
