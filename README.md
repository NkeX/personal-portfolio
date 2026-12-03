# Personal Portfolio

Обновлено 3 декабря 2026 года.

Персональный сайт-портфолио с публичной витриной работ и закрытым управлением проектами для одного владельца. Текущая версия завершает этап 1. В ней есть техническая основа и экран 404 для неизвестных маршрутов. Главная, витрина, админка и интеграция с Supabase запланированы на последующие этапы.

Стек: Next.js 16 с App Router, React 19, TypeScript 6 со строгой проверкой, Tailwind CSS 4 и ESLint 10. Точные версии зафиксированы в [package.json](package.json) и [package-lock.json](package-lock.json). Исходный код хранится в [приватном репозитории на GitHub](https://github.com/NkeX/personal-portfolio).

## Локальный запуск

1. Установите Git, Node.js ветки 22 (от 22.13) или 24 и npm 10 или новее.
2. Клонируйте репозиторий с аккаунтом GitHub, у которого есть доступ. Пока этап 1 находится в отдельной ветке, переключитесь на неё.

   ```sh
   git clone https://github.com/NkeX/personal-portfolio.git
   cd personal-portfolio
   git switch chore/project-foundation
   npm ci
   npm run dev
   ```

3. Откройте `http://localhost:3000`. Ожидается HTTP 404 с сообщением «Страница не найдена». Для этого запуска переменные окружения не нужны.

## Проверки и production-режим

```sh
npm run lint
npm run typecheck
npm run build
npm run start
```

Остановите dev-сервер перед проверками и перед `npm run start`. Production-сервер использует результат `npm run build`.

## Документация

- [Техническое задание](docs/SPEC.md) и [задание этапа 1](docs/CODEX-STAGE-1.md).
- [Архитектура и структура](docs/ARCHITECTURE.md).
- [Руководство разработчика](docs/DEVELOPMENT.md).
- [Переменные окружения](docs/ENVIRONMENT.md).
- [Архитектурные решения](docs/DECISIONS.md).
- [Дорожная карта](docs/ROADMAP.md) и [история изменений](CHANGELOG.md).
- [Правила для Codex](AGENTS.md) и визуальные референсы [главной](docs/reference/homepage-reference.png) и [админ-панели](docs/reference/admin-dashboard-reference.png).
