'use strict';

const permission = (action) => [
  'admin::isAuthenticatedAdmin',
  { name: 'admin::hasPermissions', config: { actions: [`plugin::vedismm.${action}`] } },
];

module.exports = { admin: { type: 'admin', routes: [
  {
    method: 'POST',
    path: '/submit',
    handler: 'vedismm.submit',
    config: {
      policies: permission('submit'),
    },
  },
  { method: 'GET', path: '/settings', handler: 'vedismm.getSettings', config: { policies: permission('settings.read') } },
  { method: 'PUT', path: '/settings', handler: 'vedismm.updateSettings', config: { policies: permission('settings.update') } },
] } };
