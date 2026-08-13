# VediSMM — контент Strapi в черновики соцсетей

VediSMM связывает контент Strapi с публикацией в соцсетях. Авторизованные администраторы могут отправлять записи в черновики и очереди публикации VediSMM с идемпотентными ключами по content type, entry ID и updatedAt.

## Возможности

- Совместимость со Strapi 5.
- Маппинг title/name, body/content/description, публичного URL, выбранных получателей и tracking options в строгий draft input VediSMM.
- API base URL и токен задаются через environment variables.
- Admin route защищён Strapi admin authentication и CSRF token checks.
- Проверка npm artifact и Docker smoke.

## Требования

Для работы нужен аккаунт VediSMM и персональный токен доступа. VediSMM — внешний сервис для планирования и публикации контента в соцсетях.

Маркетплейс: [Strapi Marketplace](https://market.strapi.io/).
