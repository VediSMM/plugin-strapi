'use strict';

module.exports = [
  {
    method: 'POST',
    path: '/submit',
    handler: 'vedismm.submit',
    config: {
      policies: ['admin::isAuthenticatedAdmin'],
    },
  },
];
