const { assert, exists, read } = require('./helpers');

const requiredFiles = [
  'strapi-server.js',
  'strapi-admin.js',
  'server/index.js',
  'server/controllers/vedismm.js',
  'server/services/content-mapper.js',
  'server/services/idempotency.js',
  'server/services/vedismm-gateway.js',
  'server/services/submission-service.js',
  'server/routes/index.js',
  'admin/src/index.js',
];

for (const file of requiredFiles) {
  assert.equal(exists(file), true, `${file} exists`);
}

const pkg = JSON.parse(read('package.json'));
assert.equal(pkg.name, '@vedismm/strapi-plugin-vedismm');
assert.equal(pkg.strapi.name, 'vedismm');
assert.ok(pkg.keywords.includes('strapi-plugin'));
assert.ok(pkg.peerDependencies['@strapi/strapi'].includes('<6.0.0'));

const mapper = require('../server/services/content-mapper');
const draft = mapper.fromEntry({
  id: 42,
  documentId: 'doc-42',
  title: '  Strapi &amp; VediSMM  ',
  body: '<p>Hello&nbsp;<strong>Strapi</strong></p>',
  slug: 'strapi-vedismm',
  updatedAt: '2026-07-21T01:00:00.000Z',
}, {
  contentType: 'api::article.article',
  publicUrl: 'https://example.test/blog/strapi-vedismm',
  accountIds: ['101', '101'],
  groupIds: ['201'],
  mediaIds: ['301'],
});

assert.equal(draft.title, 'Strapi & VediSMM');
assert.equal(draft.content, 'Hello Strapi');
assert.equal(draft.link, 'https://example.test/blog/strapi-vedismm');
assert.deepEqual(draft.account_ids, [101]);
assert.deepEqual(draft.group_ids, [201]);
assert.deepEqual(draft.media_ids, [301]);
assert.equal(draft.metadata.cms, 'strapi');
assert.equal(draft.metadata.content_type, 'api::article.article');

const idempotency = require('../server/services/idempotency');
assert.equal(
  idempotency.forAction('install-abc', 'api::article.article', 42, '2026-07-21T01:00:00.000Z', 'draft'),
  'cms:install-abc:api--article.article:42:2026-07-21T01-00-00.000Z:draft'
);

const controllerSource = read('server/controllers/vedismm.js');
assert.ok(controllerSource.includes('ctx.state.user'));
assert.ok(controllerSource.includes('csrfToken'));

console.log('Strapi domain tests passed.');
