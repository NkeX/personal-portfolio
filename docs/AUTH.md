# Вход владельца NkeX

Владелец открывает `/<ADMIN_PATH>/login`, вводит пароль и попадает в `/<ADMIN_PATH>`. Форма запрашивает пароль после загрузки JavaScript, чтобы браузер отправлял корректный Origin при политике no-referrer. Email задаётся в окружении. Supabase Auth проверяет пару email и пароль, а сервер допускает только UUID из `ADMIN_USER_ID`. Кнопка «Выйти» в боковом меню панели завершает текущую сессию. Если удалённый отзыв не подтверждён, локальная cookie удаляется, а страница входа сообщает о сбое Supabase.

## Настроить один аккаунт

1. В существующем проекте Supabase примените миграции из репозитория. В Dashboard откройте настройки **Authentication** и отключите **Allow new users to sign up** и **Allow anonymous sign-ins**. Для локального стека это уже задано в `supabase/config.toml`. [Настройки Supabase Auth](https://supabase.com/docs/guides/auth/general-configuration).
2. В **Authentication → Users** вручную создайте учётную запись владельца с подтверждённым email и уникальным паролем. Если такая запись уже существует, используйте её UUID. [Пользователи Supabase Auth](https://supabase.com/docs/guides/auth/users).
3. В SQL Editor проверьте `select user_id from portfolio_private.owner;`. Если таблица пуста, внесите UUID командой `insert into portfolio_private.owner (user_id) values ('<UUID владельца>');`. Если запись уже есть, сначала сверяйте её с учётной записью из Dashboard. Эта запись используется существующими правилами RLS и Storage.
4. В `.env.local` или защищённых переменных серверного окружения задайте `ADMIN_EMAIL` и `ADMIN_USER_ID`. Используйте email и UUID того же владельца. Также нужны `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` из существующего проекта. Приложение получает сам пароль только при отправке формы. [Переменные окружения](ENVIRONMENT.md).
5. В защищённом окружении добавьте `ADMIN_PATH` и `ADMIN_GATE_SECRET`. Перезапустите Next.js. Откройте `/<ADMIN_PATH>/login`. Проверьте вход, перезагрузку `/<ADMIN_PATH>` и выход.

Управление содержимым доступно после настройки RLS владельца. [Руководство по панели](ADMIN.md).

## Смена скрытого адреса

Измените `ADMIN_PATH` и перезапустите приложение. Старый адрес возвращает 404. Cookie привязана к прежнему пути и не отправляется по новому, поэтому войдите заново. Полный скрытый адрес открывает только форму входа, а доступ к управлению проверяется в Supabase Auth и RLS.

## Смена пароля

В Dashboard откройте **Authentication → Users** и выберите аккаунт по UUID. Действие **Send password recovery** отправляет письмо, для завершения которого нужен обработчик смены пароля. У NkeX такого маршрута нет. Для ручной смены пароля с сохранением UUID администратор Supabase может вызвать `auth.admin.updateUserById(id, { password })` из отдельного доверенного локального инструмента. Этот вызов требует secret key для обслуживания проекта. Ключ и новый пароль вводятся локально и не добавляются в приложение и файлы окружения. [Смена пароля через Auth Admin API](https://supabase.com/docs/reference/javascript/auth-admin-updateuserbyid) · [Что делает письмо восстановления](https://supabase.com/kb/troubleshooting/password-reset-link-logs-user-in-without-prompting-for-a-new-password-e51b22).

Пример для PowerShell. Возьмите Project URL, secret key и UUID из Dashboard. Команда вводит пароль и ключ скрыто и передаёт их напрямую через HTTPS.

```powershell
$authProjectUrl = (Read-Host 'Project URL').TrimEnd('/')
if ($authProjectUrl -notmatch '^https://[a-z0-9]+\.supabase\.co$') { throw 'Проверьте адрес проекта Supabase' }
$authOwnerId = [guid](Read-Host 'UUID владельца')
try {
  $authSecret = [System.Net.NetworkCredential]::new('', (Read-Host 'Secret key' -AsSecureString)).Password
  $authPassword = [System.Net.NetworkCredential]::new('', (Read-Host 'Новый пароль' -AsSecureString)).Password
  $authHeaders = @{ apikey = $authSecret }
  $authBody = @{ password = $authPassword } | ConvertTo-Json -Compress
  Invoke-RestMethod -Method Put -Uri "$authProjectUrl/auth/v1/admin/users/$authOwnerId" `
    -Headers $authHeaders -ContentType 'application/json' -Body $authBody -ErrorAction Stop | Out-Null
} catch {
  throw 'Supabase не подтвердил смену пароля. Проверьте проект, UUID и настройки Auth.'
} finally {
  Remove-Variable authSecret, authPassword, authBody, authHeaders -ErrorAction SilentlyContinue
}
```

После изменения проверьте вход новым паролем.

## Защита и ограничения

- После проверки UUID сессию записывает официальный `@supabase/ssr`. Cookie ограничена путём `/<ADMIN_PATH>`, имеет `HttpOnly`, `SameSite=Lax` и `Secure` в production. Proxy обновляет токены. Защищённые layout, страница и операция выхода независимо вызывают `requireAdmin` либо переиспользуют её проверку в пределах запроса. Она запрашивает `auth.getUser()` и сверяет UUID.
- POST-запросы входа и выхода используют Next.js Server Actions и требуют совпадения Origin с хостом. Административные ответы имеют `no-store`.
- Форма пропускает не более пяти попыток в минуту на процесс Next.js. Встроенный лимит Supabase применяется к Auth API. Счётчик процесса сбрасывается при рестарте, может временно задержать вход владельца и не синхронизируется между экземплярами. Перед публичным запуском нужен единый лимит для POST на `/<ADMIN_PATH>/login` на доверенном входном прокси. Прямые обращения к Auth API ограничивает Supabase, для серверных запросов он видит адрес исходящего трафика приложения. [Лимиты Supabase Auth](https://supabase.com/docs/guides/auth/rate-limits) · [Защита Server Actions](https://nextjs.org/blog/security-nextjs-server-components-actions).
- Выход отзывает refresh token текущей сессии средствами Supabase и удаляет cookie. Уже выданный access token может действовать до истечения срока. [Supabase Auth signOut](https://supabase.com/docs/reference/javascript/auth-signout).

## Проверить с реальным Supabase

Используйте изолированный локальный стек или отдельное тестовое окружение существующего проекта. Подтвердите вход владельца и отказ для неверного пароля. Сверьте UUID в env и базе. Проверьте обновление токена, выход и запрет прямого перехода на `/admin` и переадресацию скрытого маршрута на форму входа из нового контекста. Убедитесь, что настройка Auth отклоняет регистрации через API. Политики Data API и Storage проверьте существующими [локальными сценариями](SUPABASE.md) с непривилегированным клиентом.

В текущей среде проверены браузерные сценарии с тестовым HTTP-сервером Auth и SQL-политики в изолированном PostgreSQL. Реальный Supabase Auth, Data API и Storage требуют отдельной проверки. Локальный контейнерный движок недоступен, CLI не авторизован.
