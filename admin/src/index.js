'use strict';

const React = require('react');
const logo = require('./logo');
const messages = require('./messages');

function PluginIcon() {
  return React.createElement('img', { src: logo, alt: '', width: 20, height: 20 });
}

module.exports = {
  register(app) {
    app.addMenuLink({
      to: 'plugins/vedismm',
      icon: PluginIcon,
      intlLabel: {
        id: 'vedismm.plugin.name',
        defaultMessage: 'VediSMM',
      },
      Component: () => import('./pages/TrackingSettings.js'),
      permissions: [{ action: 'plugin::vedismm.settings.read', subject: null }],
    });
    app.registerPlugin({ id: 'vedismm', name: 'VediSMM' });
  },
  async registerTrads({ locales }) {
    return locales.map((locale) => ({ locale, data: { 'vedismm.plugin.name': messages(locale).brand } }));
  },
};
