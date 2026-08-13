'use strict';

const routes = require('./routes');
const controller = require('./controllers/vedismm');
const contentMapper = require('./services/content-mapper');
const idempotency = require('./services/idempotency');
const createGateway = require('./services/vedismm-gateway');
const createSubmissionService = require('./services/submission-service');

module.exports = {
  async bootstrap({ strapi }) {
    const permissionService = typeof strapi.service === 'function'
      ? strapi.service('admin::permission')
      : strapi.admin.services.permission;
    await permissionService.actionProvider.registerMany([
      { section: 'plugins', displayName: 'Read VediSMM settings', uid: 'settings.read', pluginName: 'vedismm' },
      { section: 'plugins', displayName: 'Update VediSMM settings', uid: 'settings.update', pluginName: 'vedismm' },
      { section: 'plugins', displayName: 'Submit to VediSMM', uid: 'submit', pluginName: 'vedismm' },
    ]);
  },
  config: {
    default: {
      apiBaseUrl: process.env.VEDISMM_API_BASE_URL || 'https://vedismm.ru/api/v1',
      apiToken: process.env.VEDISMM_API_TOKEN || '',
      installId: process.env.VEDISMM_INSTALL_ID || 'strapi',
    },
    validator(config) {
      if (typeof config.apiBaseUrl !== 'string' || typeof config.apiToken !== 'string') {
        throw new Error('vedismm_invalid_server_config');
      }
    },
  },
  routes,
  controllers: { vedismm: controller },
  services: {
    'content-mapper': () => contentMapper,
    idempotency: () => idempotency,
    'vedismm-gateway': ({ strapi }) => createGateway({
      baseUrl: pluginConfig(strapi).apiBaseUrl,
      token: pluginConfig(strapi).apiToken,
    }),
    'submission-service': ({ strapi, gateway }) => createSubmissionService({
      gateway: gateway || strapi.plugin('vedismm').service('vedismm-gateway'),
      installId: pluginConfig(strapi).installId || 'strapi',
    }),
  },
};

function pluginConfig(strapi) {
  const whole = strapi.config.get('plugin::vedismm') || strapi.config.get('plugin.vedismm') || {};
  return {
    apiBaseUrl: strapi.config.get('plugin.vedismm.apiBaseUrl') || whole.apiBaseUrl || process.env.VEDISMM_API_BASE_URL || 'https://vedismm.ru/api/v1',
    apiToken: strapi.config.get('plugin.vedismm.apiToken') || whole.apiToken || process.env.VEDISMM_API_TOKEN || '',
    installId: strapi.config.get('plugin.vedismm.installId') || whole.installId || process.env.VEDISMM_INSTALL_ID || 'strapi',
  };
}
