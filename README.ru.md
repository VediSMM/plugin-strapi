# ВедиSMM для Strapi · 1.3.0

В разделе «ВедиSMM» задайте правила для ссылок в новых черновиках. Сохранение настроек или записи в Strapi ничего не публикует. Черновик создаёт ваш код через `POST /vedismm/submit`. Запланировать публикацию можно в [календаре ВедиSMM](https://vedismm.ru/app/calendar).

## Установка · Strapi 5

1. В каталоге проекта выполните `npm install ./vedismm-strapi-plugin-vedismm-1.3.0.tgz`. Оставьте плагин в основных зависимостях проекта.
2. Создайте [токен ВедиSMM](https://vedismm.ru/app/api) с правом `posts:write` для черновиков. Для отправки в очередь дополнительно требуется `posts:publish`. Задайте `VEDISMM_API_TOKEN` в окружении сервера и выберите уникальный для сайта `VEDISMM_INSTALL_ID`.
3. Выполните `npm run build` и перезапустите Strapi. Для доступа к разделу «ВедиSMM» дайте роли право `plugin::vedismm.settings.read`, для изменений добавьте `plugin::vedismm.settings.update`.

Откройте раздел ВедиSMM. Страница показывает, задан ли токен на сервере. Чтобы проверить доступ к API, создайте тестовый черновик по [инструкции](docs/ru/guide.md). Параметры ссылок изначально выключены.

[English](README.md) · [Подключённые аккаунты](https://vedismm.ru/app/accounts) · [Импорт CSV](https://vedismm.ru/app/calendar/import)
