'use strict';

const React = require('react');
const h = React.createElement;
const messages = require('../messages');
const logo = require('../logo');

function normalize(value = {}) {
  const shortenLinks = value.shortenLinks === true;
  return {
    shortenLinks, addSource: shortenLinks && value.addSource === true,
    ...(value.vkMessageButton === true ? { vkMessageButton: true } : {}),
  };
}

function TrackingSettingsPage({ loadSettings, saveSettings, locale, canUpdate, ui }) {
  const { Box, Button, Checkbox, Typography } = ui;
  const t = messages(locale);
  const [settings, setSettings] = React.useState(normalize);
  const [configured, setConfigured] = React.useState(false);
  const [status, setStatus] = React.useState('loading');
  const [attempt, retry] = React.useReducer((value) => value + 1, 0);

  React.useEffect(() => {
    let active = true;
    setStatus('loading');
    loadSettings().then((value) => {
      if (!active) return;
      setSettings(normalize(value));
      setConfigured(value.tokenConfigured === true);
      setStatus('');
    }).catch(() => { if (active) setStatus('loadError'); });
    return () => { active = false; };
  }, [loadSettings, attempt]);

  const busy = status === 'loading' || status === 'saving';
  const locked = busy || status === 'loadError' || !canUpdate;
  const update = (key, checked) => {
    if (locked) return;
    setSettings((value) => normalize({ ...value, [key]: checked }));
    setStatus('');
  };
  const submit = async (event) => {
    event.preventDefault();
    if (locked) return;
    setStatus('saving');
    try {
      await saveSettings(settings);
      setStatus('saved');
    } catch {
      setStatus('saveError');
    }
  };

  const link = (path, title) => h('a', {
    href: 'https://vedismm.ru' + path, target: '_blank', rel: 'noopener noreferrer',
    style: { textDecoration: 'underline', color: 'inherit', textUnderlineOffset: '3px' },
  }, title);
  const field = (id, key, label, help, disabled) => h('div', null,
    h(Checkbox, {
      id, checked: settings[key] === true, disabled: locked || disabled,
      onCheckedChange: (checked) => update(key, checked),
      'aria-describedby': id + '-help',
    }, label),
    h(Typography, { tag: 'p', id: id + '-help', textColor: 'neutral600', style: { margin: '6px 0 0 24px' } }, help));
  const row = { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' };
  const error = status === 'saveError' || status === 'loadError';

  return h('main', { lang: t.lang, style: { padding: 'clamp(16px, 4vw, 56px)', maxWidth: '780px', overflowWrap: 'anywhere' } },
    h('header', { style: row },
      h('img', { src: logo, width: 36, height: 36, alt: '' }),
      h(Typography, { tag: 'h1', variant: 'alpha' }, t.brand)),
    h(Box, { marginTop: 5, padding: 5, background: 'neutral0', hasRadius: true, shadow: 'filterShadow' },
      h('form', { onSubmit: submit, 'aria-busy': busy, style: { display: 'grid', gap: '20px' } },
        h('div', null,
          h(Typography, { tag: 'h2', variant: 'beta' }, t.title),
          h(Typography, { tag: 'p', textColor: 'neutral600', style: { marginTop: '8px' } }, t.intro)),
        status !== 'loading' && status !== 'loadError' && h(Typography, { tag: 'p' },
          configured ? t.configured : t.missing, ' ', link('/app/api', t.token), ' · ', link('/app/audience', t.audience)),
        h(Typography, { tag: 'p' }, link('/app/rss?edit=1', t.rss), ' ', t.rssHelp),
        field('vedismm-vk-button', 'vkMessageButton', t.vkButton, t.vkHelp, false),
        field('vedismm-shorten-links', 'shortenLinks', t.shorten, t.shortenHelp, false),
        field('vedismm-add-source', 'addSource', t.source,
          settings.shortenLinks ? t.sourceHelp : t.disabledHelp, !settings.shortenLinks),
        h('div', { style: row },
          status === 'loadError'
            ? h(Button, { type: 'button', onClick: retry }, t.retry)
            : canUpdate && h(Button, { type: 'submit', disabled: locked, loading: status === 'saving' }, t.save),
          h(Typography, { tag: 'div', role: error ? 'alert' : 'status', textColor: error ? 'danger600' : 'neutral700' },
            status ? t[status] : !canUpdate && t.readOnly)))),
    h(Typography, { tag: 'nav', textColor: 'primary600', style: { ...row, marginTop: '20px' } },
      link('/app/accounts', t.accounts), link('/app/calendar', t.calendar),
      link('/app/calendar/import', t.importCsv), link('/plugins#strapi', t.guide)));
}

const updatePermission = [{ action: 'plugin::vedismm.settings.update', subject: null }];

function VediSMMSettings() {
  const { useFetchClient, useRBAC } = require('@strapi/strapi/admin');
  const { useIntl } = require('react-intl');
  const ui = require('@strapi/design-system');
  const { locale } = useIntl();
  const { allowedActions } = useRBAC(updatePermission);
  const client = useFetchClient();
  const loadSettings = React.useCallback(async () => (await client.get('/vedismm/settings')).data, [client]);
  const saveSettings = React.useCallback(async (value) => client.put('/vedismm/settings', value), [client]);
  return h(TrackingSettingsPage, { loadSettings, saveSettings, locale, canUpdate: allowedActions.canUpdate, ui });
}

module.exports = VediSMMSettings;
module.exports.TrackingSettingsPage = TrackingSettingsPage;
module.exports.normalize = normalize;
