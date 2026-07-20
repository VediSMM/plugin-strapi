# VediSMM для Strapi

VediSMM для Strapi отправляет записи content types в VediSMM как черновики и публикационные задания. Плагин предоставляет server-side services и admin route для авторизованных пользователей Strapi.

## Требования

- Strapi 4.15 или 5.
- Node.js 18 или новее.
- Аккаунт VediSMM и персональный токен со scope `posts:write`, `posts:publish`, `accounts:read`, `groups:read`.

## Установка

1. Установите `@vedismm/strapi-plugin-vedismm`.
2. Укажите `VEDISMM_API_BASE_URL=https://vedismm.ru/api/v1`.
3. Сохраните `VEDISMM_API_TOKEN` в secret environment.
4. Пересоберите Strapi admin panel и перезапустите Strapi.

Официальный маркетплейс: [Strapi Marketplace](https://market.strapi.io/).

## Публикация

Запустите `npm pack` или `bash scripts/package.sh --check`, чтобы проверить npm artifact перед отправкой пакета в Strapi Marketplace.
