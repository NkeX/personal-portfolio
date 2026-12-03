# Personal Portfolio

Обновлено 3 декабря 2026 года.

Персональный сайт-портфолио NkeX. Публичная часть включает главную с Canvas-логотипом, каталог `/works` с фильтрами и страницы `/works/[slug]` с галереями. На этапе 3 каталог использует шесть демонстрационных проектов и один закрытый для публичных маршрутов черновик. Supabase и админ-панель запланированы.

Стек: Next.js 16 с App Router, React 19, TypeScript 6 со строгой проверкой, Tailwind CSS 4 и ESLint 10. Точные версии зафиксированы в [package.json](package.json) и [package-lock.json](package-lock.json). Исходный код хранится в [приватном репозитории на GitHub](https://github.com/NkeX/personal-portfolio).

## Локальный запуск

1. Установите Git, Node.js ветки 22 (от 22.13) или 24 и npm 10 или новее.
2. Клонируйте репозиторий с аккаунтом GitHub, у которого есть доступ. До принятия этапа 3 переключитесь на ветку портфолио.

   ```sh
   git clone https://github.com/NkeX/personal-portfolio.git
   cd personal-portfolio
   git switch feature/portfolio
   npm ci
   npm run dev
   ```

3. Откройте `http://localhost:3000`. Из шапки можно перейти в «Работы», выбрать категорию и открыть проект. Фильтр хранится в параметре `category`, поэтому выбранную подборку можно открыть по ссылке. Для запуска этапа достаточно установки зависимостей.

## Проверки и production-режим

```sh
npm run lint
npm run typecheck
npm run build
npm run start
```

Остановите dev-сервер перед проверками и перед `npm run start`. Production-сервер использует результат `npm run build`.

## Документация

- [Техническое задание](docs/SPEC.md), [задание этапа 3](docs/CODEX-STAGE-3.md) и [модель проекта](docs/DATA-MODEL.md).
- [Архитектура и структура](docs/ARCHITECTURE.md).
- [Дизайн главной и портфолио](docs/DESIGN.md).
- [Руководство разработчика](docs/DEVELOPMENT.md).
- [Переменные окружения](docs/ENVIRONMENT.md).
- [Архитектурные решения](docs/DECISIONS.md).
- [Дорожная карта](docs/ROADMAP.md) и [история изменений](CHANGELOG.md).
- [Правила для Codex](AGENTS.md) и визуальные референсы [главной](docs/reference/homepage-reference.png) и [админ-панели](docs/reference/admin-dashboard-reference.png).
