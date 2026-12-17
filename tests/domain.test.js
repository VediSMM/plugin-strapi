const { assert, exists, read } = require('./helpers');

(async () => {
const mapButton = require('../server/services/content-mapper').fromEntry;
assert.equal(mapButton({ id: 1 }, { vkMessageButton: true }).vk_message_button, true);
assert.equal(mapButton({ id: 1 }, { vk_message_button: true }).vk_message_button, true);
assert.equal(mapButton({ id: 1 }, { vkMessageButton: 'false' }).vk_message_button, undefined);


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
assert.equal(pkg.strapi.kind, 'plugin');
assert.equal(pkg.strapi.name, 'vedismm');
assert.ok(pkg.keywords.includes('strapi-plugin'));
assert.equal(pkg.peerDependencies['@strapi/strapi'], '>=5.0.0 <6.0.0');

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
  shortenLinks: true,
  addSource: true,
});

assert.equal(draft.title, 'Strapi & VediSMM');
assert.equal(draft.content, 'Hello Strapi');
assert.equal(draft.link, 'https://example.test/blog/strapi-vedismm');
assert.deepEqual(draft.account_ids, [101]);
assert.deepEqual(draft.group_ids, [201]);
assert.deepEqual(draft.media_ids, [301]);
assert.deepEqual(Object.keys(draft).sort(), [
  'account_ids', 'content', 'group_ids', 'link', 'media_ids', 'options', 'title',
]);
assert.deepEqual(draft.options, { tracking: { shorten_links: true, add_source: true } });
assert.deepEqual(mapper.fromEntry({ id: 1 }, { shortenLinks: false, addSource: true }).options,
  { tracking: { shorten_links: false, add_source: false } });
for (const rejected of [1, 'true', '1', null, undefined]) {
  assert.deepEqual(mapper.fromEntry({ id: 1 }, { shortenLinks: rejected, addSource: true }).options,
    { tracking: { shorten_links: false, add_source: false } });
}
const unchanged = 'https://example.test/a?utm_source=old&utm_term=first&utm_term=second#frag';
assert.equal(mapper.fromEntry({ id: 1, body: unchanged }, { shortenLinks: true, addSource: true }).content, unchanged);

const idempotency = require('../server/services/idempotency');
assert.equal(
  idempotency.forAction('install-abc', 'api::article.article', 42, '2026-07-21T01:00:00.000Z', 'draft'),
  'cms:install-abc:api--article.article:42:2026-07-21T01-00-00.000Z:draft'
);

const controllerSource = read('server/controllers/vedismm.js');
assert.ok(controllerSource.includes('ctx.state.user'));
assert.ok(controllerSource.includes('csrfToken'));

const serverPlugin = require('../server');
assert.equal(typeof serverPlugin, 'object');
assert.equal(typeof serverPlugin.bootstrap, 'function');
assert.equal(typeof serverPlugin.controllers.vedismm, 'function');
assert.equal(typeof serverPlugin.services['submission-service'], 'function');
const routes = serverPlugin.routes;
assert.equal(routes.admin.type, 'admin');
assert.equal(routes.admin.routes.find((route) => route.path === '/submit').config.policies[0], 'admin::isAuthenticatedAdmin');
assert.deepEqual(routes.admin.routes.find((route) => route.path === '/submit').config.policies[1].config.actions,
  ['plugin::vedismm.submit']);
assert.ok(routes.admin.routes.some((route) => route.method === 'GET' && route.path === '/settings'));
assert.ok(routes.admin.routes.some((route) => route.method === 'PUT' && route.path === '/settings'));

const admin = require('../admin/src');
const trackingPageSource = read('admin/src/pages/TrackingSettings.js');
assert.ok(trackingPageSource.includes("require('@strapi/strapi/admin')"));
assert.ok(!trackingPageSource.includes("require('@strapi/helper-plugin')"));
let menuLink;
let plugin;
admin.register({
  addMenuLink(value) { menuLink = value; },
  registerPlugin(value) { plugin = value; },
});
assert.deepEqual(menuLink.permissions, [{ action: 'plugin::vedismm.settings.read', subject: null }]);
assert.equal(typeof menuLink.icon, 'function');
assert.equal(typeof (await menuLink.Component()).default, 'function');
assert.equal(plugin.id, 'vedismm');
assert.equal(menuLink.to, 'plugins/vedismm');
const translations = await admin.registerTrads({ locales: ['ru', 'en'] });
assert.deepEqual(translations.map(({ data }) => data[menuLink.intlLabel.id]), ['ВедиSMM', 'VediSMM']);

console.log('Strapi domain tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
