# VediSMM для Strapi

VediSMM для Strapi отправляет записи content types в VediSMM как черновики и публикационные задания. Плагин предоставляет server-side services и admin route для авторизованных пользователей Strapi.

## Требования

- Strapi 5.
- Node.js 18 или новее.
- Аккаунт VediSMM и персональный токен со scope `posts:write`, `posts:publish`, `accounts:read`, `groups:read`.

## Установка

1. Установите `@vedismm/strapi-plugin-vedismm`.
2. Укажите `VEDISMM_API_BASE_URL=https://vedismm.ru/api/v1`.
3. Сохраните `VEDISMM_API_TOKEN` в secret environment.
4. Пересоберите Strapi admin panel и перезапустите Strapi.

## Трекинг ссылок

На зарегистрированной admin-странице VediSMM есть две изначально выключенные
настройки. **Сокращать ссылки** просит ВедиSMM создать отдельную короткую ссылку
для каждой целевой площадки. **Добавлять источник площадки** доступна только при
включённом сокращении. Сохранение или отправка с выключенным сокращением
сбрасывает источник на сервере. Авторизованные admin routes проверяют
соответствующие permissions плагина Strapi.

Плагин сохраняет и восстанавливает два значения из plugin store Strapi, затем
передаёт только `options.tracking.shorten_links` и
`options.tracking.add_source`. Настройку включает только булево `true`; похожие
строки и числа отклоняются. Контент и URL не переписываются, состояние созданных
ссылок не хранится.

UTM precedence выполняется на сервере: если непустой `utm_source` отсутствует,
ВедиSMM добавляет `utm_source=<network>` и сохраняет существующий `utm_term`.
Если `utm_source` уже есть, ВедиSMM сохраняет его, а все значения `utm_term`
заменяет (или добавляет одно) ровно одним `utm_term=<network>`. Все остальные
query-параметры, encoded values, их порядок и fragment остаются без изменений.

Исходящий запрос черновика использует только серверные
`VEDISMM_API_BASE_URL` и Bearer `VEDISMM_API_TOKEN`; browser input не может
задавать ни одно из этих значений.

Официальный маркетплейс: [Strapi Marketplace](https://market.strapi.io/).

## Публикация

Запустите `npm pack` или `bash scripts/package.sh --check`, чтобы проверить npm artifact перед отправкой пакета в Strapi Marketplace.
