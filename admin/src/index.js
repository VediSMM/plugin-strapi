'use strict';

const React = require('react');

function PaperPlaneIcon() {
  return React.createElement('svg', { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false },
    React.createElement('path', { d: 'M3 11.5 21 3l-6.5 18-3.5-7-8-2.5Zm9.2.5 1.8 3.6L17.4 6 7.8 10.5l4.4 1.5Z' }));
}

module.exports = {
  register(app) {
    app.addMenuLink({
      to: '/plugins/vedismm',
      icon: PaperPlaneIcon,
      intlLabel: {
        id: 'vedismm.plugin.name',
        defaultMessage: 'VediSMM',
      },
      Component: async () => ({ default: require('./pages/TrackingSettings').default }),
      permissions: [{ action: 'plugin::vedismm.settings.read', subject: null }],
    });
    app.registerPlugin({ id: 'vedismm', name: 'VediSMM' });
  },
  bootstrap() {},
};
