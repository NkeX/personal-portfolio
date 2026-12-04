# Personal Portfolio

Обновлено 4 декабря 2026 года.

Персональный сайт-портфолио NkeX. Публичная часть включает главную с Canvas-логотипом, каталог `/ru/works`, страницы `/ru/works/[slug]` и [страницу «Обо мне»](docs/ABOUT-PAGE.md) по адресу `/ru/about`. Те же маршруты доступны под `/en`. Каталог, детали работ и профессиональный профиль читают опубликованные данные из Supabase. Для подключения примените миграции и задайте настройки проекта. Вход единственного владельца доступен после настройки Supabase Auth. Панель `/<ADMIN_PATH>` управляет работами, профилем, технологиями, опытом, файлами и настройками сайта.

Стек: Next.js 16 с App Router, React 19, TypeScript 6 со строгой проверкой, Tailwind CSS 4 и ESLint 10. Точные версии зафиксированы в [package.json](package.json) и [package-lock.json](package-lock.json). Исходный код хранится в [приватном репозитории на GitHub](https://github.com/NkeX/personal-portfolio).

## Локальный запуск

1. Установите Git, Node.js ветки 22 (от 22.13) или 24 и npm 10 или новее.
2. Клонируйте репозиторий с аккаунтом GitHub, у которого есть доступ. Для визуальной проверки этапа 8.1 переключитесь на ветку навигации.

   ```sh
   git clone https://github.com/NkeX/personal-portfolio.git
   cd personal-portfolio
   git switch feature/modern-frame-navigation
   npm ci
   npm run dev
   ```

3. Откройте `http://localhost:3000`. Из шапки можно перейти в «Работы», выбрать категорию и открыть проект. Фильтр хранится в параметре `category`, поэтому выбранную подборку можно открыть по ссылке. Главная работает без Supabase. Для каталога и страницы «Обо мне» примените миграции и настройте `.env.local` по [инструкции Supabase](docs/SUPABASE.md).

Для настройки закрытого входа вручную создайте учётную запись в Supabase, сверьте UUID модели RLS и задайте `ADMIN_EMAIL` и `ADMIN_USER_ID`. [Настройка входа и смена пароля](docs/AUTH.md).

## Проверки и production-режим

```sh
npm run lint
npm run typecheck
npm run build
npm run start
```

Остановите dev-сервер перед проверками и перед `npm run start`. Production-сервер использует результат `npm run build`.

## Навигация на главной

По умолчанию ссылки «Работы» и «Обо мне» находятся над логотипом. Для быстрого возврата верхней панели и прежней компоновки задайте `HOME_NAV_LAYOUT=rail` в серверном окружении и перезапустите приложение.

## Документация

- [Техническое задание](docs/SPEC.md), [задание этапа 7](docs/CODEX-STAGE-7.md) и [модель проекта](docs/DATA-MODEL.md).
- [Архитектура и структура](docs/ARCHITECTURE.md).
- [Руководство по панели](docs/ADMIN.md), [архитектура админки](docs/ADMIN-ARCHITECTURE.md) и [работа с медиа](docs/MEDIA.md).
- [Подключение Supabase](docs/SUPABASE.md), [схема базы](docs/DATABASE.md) и [модель доступа](docs/SECURITY.md).
- [Дизайн главной и портфолио](docs/DESIGN.md) и [референс Modern Frame](docs/reference/modern-frame/README.md). Панель использует компактный режим до 640 px, чтобы сохранить низкую панель и три пункта на телефонах.
- [Руководство разработчика](docs/DEVELOPMENT.md).
- [Переменные окружения](docs/ENVIRONMENT.md).
- [Архитектурные решения](docs/DECISIONS.md).
- [Дорожная карта](docs/ROADMAP.md) и [история изменений](CHANGELOG.md).
- [Правила для Codex](AGENTS.md) и визуальные референсы [главной](docs/reference/homepage-reference.png) и [админ-панели](docs/reference/admin/README.md).
