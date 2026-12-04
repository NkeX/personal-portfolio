# База данных

Миграции этапов 4–7 описывают схему публичного портфолио, содержимое «Обо мне», доступ и хранилище. Применение и обновление типов описаны в [SUPABASE.md](SUPABASE.md).

| Миграция | Содержимое |
| --- | --- |
| [20261203000100_projects.sql](../supabase/migrations/20261203000100_projects.sql) | `public.projects`, enum `project_status`, приватная запись владельца, ограничения, триггер дат, индекс и RLS. |
| [20261203000200_project_storage.sql](../supabase/migrations/20261203000200_project_storage.sql) | Приватный bucket, ограничения загрузки и политики чтения и управления объектами. |
| [20261203000300_about_page.sql](../supabase/migrations/20261203000300_about_page.sql) | Профиль, технологии, хронология, ограничения, индексы и RLS. |
| [20261203000400_site_settings.sql](../supabase/migrations/20261203000400_site_settings.sql) | Единственная запись настроек, RLS владельца и публичная проекция видимых ссылок. |

```mermaid
erDiagram
  AUTH_USERS ||--o| PORTFOLIO_OWNER : "учётная запись владельца"
  PROJECTS ||--o{ STORAGE_OBJECTS : "ссылки в обложке и JSON-галерее"
  ABOUT_PROFILE ||--o{ ABOUT_SKILLS : "технологии профиля"
  ABOUT_PROFILE {
    smallint id PK
    text display_name
    project_status status
  }
  ABOUT_SKILLS {
    uuid id PK
    smallint profile_id FK
    about_skill_category category
    boolean is_visible
  }
  WORK_EXPERIENCE {
    uuid id PK
    date start_date
    date end_date
    project_status status
  }
  AUTH_USERS {
    uuid id PK
  }
  PORTFOLIO_OWNER {
    boolean singleton PK
    uuid user_id FK
  }
  PROJECTS {
    uuid id PK
    text slug UK
    project_status status
    text cover_image
    jsonb gallery
    timestamptz published_at
  }
  STORAGE_OBJECTS {
    text bucket_id
    text name
  }
```

Связь проекта с объектами показана логически. `cover_image` и `gallery` хранят относительные пути. Политика Storage проверяет ссылки для каждого чтения. Файл может ещё отсутствовать, в этом случае интерфейс показывает заглушку.

| Поле `public.projects` | SQL | Ограничения и значения по умолчанию |
| --- | --- | --- |
| `id` | `uuid` | Первичный ключ, `gen_random_uuid()`. |
| `title` | `text` | Обязательно, 2–100 символов после обрезки пробелов. |
| `slug` | `text` | Обязательно, уникально, до 120 символов, строчные латинские буквы и цифры, дефис между частями. |
| `short_description` | `text` | Обязательно, 10–240 символов после обрезки пробелов. |
| `description` | `text` | Допускает `null`. |
| `cover_image` | `text` | Допускает `null`. Путь к файлу в `cover` данного проекта. |
| `gallery` | `jsonb` | Обязательно, по умолчанию `[]`. Строковые `path` и `alt`, пути уникальны в пределах галереи и принадлежат папке `gallery` проекта. |
| `category` | `text` | `null` или 1–80 символов без внешних пробелов. |
| `technologies` | `text[]` | Пустой массив по умолчанию, элементы `null` запрещены. |
| `project_url` | `text` | Допускает `null`. Схема HTTP(S), полный разбор URL на серверной границе. |
| `is_featured` | `boolean` | Обязательно, по умолчанию `false`. |
| `status` | `public.project_status` | `draft` по умолчанию, второе значение — `published`. |
| `published_at` | `timestamptz` | Триггер устанавливает при публикации, сохраняет при редактировании опубликованной записи и очищает при снятии с публикации. |
| `created_at`, `updated_at` | `timestamptz` | Ставятся при вставке. При редактировании обновляется `updated_at`. |

Первичный ключ ускоряет поиск по UUID, уникальный индекс — по slug. Частичный индекс `projects_published_order_idx` покрывает публичную сортировку от новых публикаций к старым по `published_at DESC, id`.

## Таблицы страницы «Обо мне»

| Таблица | Поля и ограничения |
| --- | --- |
| `about_profile` | `smallint id` допускает только 1. Обязательное `display_name`, необязательные `professional_title`, `subtitle`, `description`, массив `focus_areas`, `status` по умолчанию `draft`. |
| `about_skills` | UUID, ссылка `profile_id`, обязательные `name` и `category`, необязательные `icon_key` и `description`, `sort_order` по умолчанию 0, `is_visible` по умолчанию `false`. Удаление профиля каскадно удаляет его технологии. |
| `work_experience` | UUID, обязательная `position` и `start_date`, необязательные `company`, `location`, `work_type`, `end_date`, `description`, `company_url` и `sort_order`. `achievements` и `technologies` — массивы текста. Для опубликованной записи требуется дата окончания или `is_current`. `status` по умолчанию `draft`. |

Триггеры всех трёх таблиц выставляют `created_at` и `updated_at`. Частичные индексы поддерживают сортировку видимых технологий и опубликованного опыта. Ключ иконки ограничен строкой из латинских букв, цифр и дефиса. Файл миграции содержит полный перечень типов и ограничений.

`public.site_settings` принимает только `id = 1`, сохраняет название, описание и пары `*_url`/`*_visible` для Discord, Telegram, GitHub и Instagram. Видимой ссылке требуется HTTPS-адрес. `get_public_site_settings()` исключает отключённые адреса из публичной выдачи. Миграция не добавляет демонстрационных строк.

Изменения схемы добавляйте новой миграцией. Проверяйте её на пустом тестовом экземпляре и на экземпляре предыдущей версии с тестовыми данными. Обновляйте типы SDK и запускайте проверки доступа после изменения таблицы, триггеров или политик.


## Посещения

Миграция 20261204000200_analytics.sql добавляет page_views с RLS, индексами по времени, пути и суточному хешу. Запись проходит через record_page_view с проверкой полей, блокировкой на хеш и отсечением повторов за пять секунд. Агрегаты analytics_overview, analytics_daily и analytics_breakdown выполняются под сессией владельца. Отчёты группируются по UTC.
