'use strict';

const ru = {
  lang: 'ru',
  brand: 'ВедиSMM',
  title: 'Ссылки в публикациях',
  intro: 'Настройки действуют для новых черновиков. Сохранение настроек ничего не публикует.',
  configured: 'Токен задан на сервере. Эта страница не проверяет доступ к API.',
  missing: 'Для отправки записей задайте VEDISMM_API_TOKEN на сервере и перезапустите Strapi.',
  token: 'Управление токенами',
  shorten: 'Сокращать ссылки',
  shortenHelp: 'Для каждой соцсети ВедиSMM создаст свою короткую ссылку и посчитает переходы.',
  source: 'Добавлять источник перехода',
  sourceHelp: 'ВедиSMM запишет название соцсети в utm_source. Если метка уже заполнена, название попадёт в utm_term.',
  disabledHelp: 'Сначала включите сокращение ссылок.',
  save: 'Сохранить настройки',
  loading: 'Загружаем настройки…',
  saving: 'Сохраняем настройки…',
  saved: 'Настройки сохранены.',
  readOnly: 'У вас есть право только на просмотр настроек.',
  loadError: 'Не удалось загрузить настройки. Проверьте доступ и повторите попытку.',
  saveError: 'Не удалось сохранить настройки. Проверьте доступ и попробуйте ещё раз.',
  retry: 'Загрузить ещё раз',
  accounts: 'Подключённые аккаунты',
  calendar: 'Календарь',
  importCsv: 'Импорт CSV',
  guide: 'Как подключить Strapi',
};

const en = {
  lang: 'en',
  brand: 'VediSMM',
  title: 'Links in posts',
  intro: 'These defaults apply to new drafts. Saving settings does not publish anything.',
  configured: 'The server has an API token. This page does not verify access.',
  missing: 'To send entries, set VEDISMM_API_TOKEN on the server and restart Strapi.',
  token: 'Manage API tokens',
  shorten: 'Shorten links',
  shortenHelp: 'VediSMM creates a short link for each social network and counts clicks separately.',
  source: 'Add the traffic source',
  sourceHelp: 'VediSMM puts the network name in utm_source. If that tag already has a value, the name goes in utm_term.',
  disabledHelp: 'Turn on link shortening first.',
  save: 'Save settings',
  loading: 'Loading settings…',
  saving: 'Saving settings…',
  saved: 'Settings saved.',
  readOnly: 'You can only view these settings.',
  loadError: 'Could not load settings. Check your access and try again.',
  saveError: 'Could not save settings. Check your access and try again.',
  retry: 'Try again',
  accounts: 'Connected accounts',
  calendar: 'Calendar',
  importCsv: 'Import CSV',
  guide: 'Strapi setup guide',
};

module.exports = function messages(locale) {
  return /^ru(?:[-_]|$)/i.test(locale) ? ru : en;
};
