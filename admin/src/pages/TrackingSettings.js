'use strict';

const React = require('react');

function TrackingSettingsPage({ loadSettings, saveSettings }) {
  const [settings, setSettings] = React.useState({ shortenLinks: false, addSource: false });
  const [status, setStatus] = React.useState('');

  React.useEffect(() => {
    let active = true;
    loadSettings().then((value) => {
      if (active) setSettings(normalize(value));
    });
    return () => { active = false; };
  }, [loadSettings]);

  const updateShorten = (event) => {
    const shortenLinks = event.target.checked === true;
    setSettings((value) => ({ shortenLinks, addSource: shortenLinks && value.addSource }));
  };
  const updateSource = (event) => setSettings((value) => ({ ...value, addSource: value.shortenLinks && event.target.checked === true }));
  const submit = async (event) => {
    event.preventDefault();
    await saveSettings(normalize(settings));
    setStatus('Saved');
  };

  return React.createElement('main', null,
    React.createElement('h1', null, 'VediSMM link tracking'),
    React.createElement('p', null,
      React.createElement('a', { href: 'https://vedismm.ru/app/accounts' }, 'Connected accounts'), ' · ',
      React.createElement('a', { href: 'https://vedismm.ru/app/calendar' }, 'Calendar'), ' · ',
      React.createElement('a', { href: 'https://vedismm.ru/app/calendar/import' }, 'Import CSV')),
    React.createElement('form', { onSubmit: submit },
      React.createElement('label', { htmlFor: 'vedismm-shorten-links' },
        React.createElement('input', {
          id: 'vedismm-shorten-links', type: 'checkbox', checked: settings.shortenLinks,
          onChange: updateShorten, 'aria-describedby': 'vedismm-shorten-help',
        }), ' Shorten links'),
      React.createElement('p', { id: 'vedismm-shorten-help' }, 'Create a separate short link for each target network.'),
      React.createElement('label', { htmlFor: 'vedismm-add-source' },
        React.createElement('input', {
          id: 'vedismm-add-source', type: 'checkbox', checked: settings.addSource,
          disabled: !settings.shortenLinks, onChange: updateSource,
          'aria-describedby': 'vedismm-source-help-en vedismm-source-help-ru',
        }), ' Add network source'),
      React.createElement('p', { id: 'vedismm-source-help-en', lang: 'en' },
        'When non-empty utm_source is absent, VediSMM adds utm_source=<network> and preserves existing utm_term. ',
        'When utm_source exists, VediSMM preserves it and replaces all existing utm_term values (or adds one) ',
        'with exactly one utm_term=<network>. Other query parameters, encoded values, their order, and the fragment remain unchanged.'),
      React.createElement('p', { id: 'vedismm-source-help-ru', lang: 'ru' },
        'Если непустой utm_source отсутствует, ВедиSMM добавляет utm_source=<network> и сохраняет существующий utm_term. ',
        'Если utm_source уже есть, ВедиSMM сохраняет его, а все значения utm_term заменяет (или добавляет одно) ',
        'ровно одним utm_term=<network>. Остальные query-параметры, encoded values, их порядок и fragment остаются без изменений.'),
      React.createElement('button', { type: 'submit' }, 'Save'),
      React.createElement('output', { 'aria-live': 'polite' }, status)));
}

function normalize(value = {}) {
  const shortenLinks = value.shortenLinks === true;
  return { shortenLinks, addSource: shortenLinks && value.addSource === true };
}

function VediSMMSettings() {
  const { useFetchClient } = require('@strapi/strapi/admin');
  const client = useFetchClient();
  const loadSettings = React.useCallback(async () => (await client.get('/vedismm/settings')).data, [client]);
  const saveSettings = React.useCallback(async (value) => client.put('/vedismm/settings', value), [client]);
  return React.createElement(TrackingSettingsPage, { loadSettings, saveSettings });
}

module.exports = { default: VediSMMSettings, TrackingSettingsPage, normalize };
