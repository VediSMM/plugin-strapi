'use strict';

const routes = require('./routes');
const controller = require('./controllers/vedismm');
const contentMapper = require('./services/content-mapper');
const idempotency = require('./services/idempotency');
const createGateway = require('./services/vedismm-gateway');
const createSubmissionService = require('./services/submission-service');

module.exports = ({ strapi }) => {
  const gateway = createGateway({
    baseUrl: process.env.VEDISMM_API_BASE_URL || 'https://vedismm.ru/api/v1',
    token: process.env.VEDISMM_API_TOKEN || '',
  });
  const submissionService = createSubmissionService({
    gateway,
    installId: process.env.VEDISMM_INSTALL_ID || 'strapi',
  });

  return {
    routes,
    controllers: {
      vedismm: controller({ strapi, submissionService }),
    },
    services: {
      'content-mapper': contentMapper,
      idempotency,
      'vedismm-gateway': gateway,
      'submission-service': submissionService,
    },
  };
};
