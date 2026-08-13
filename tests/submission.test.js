const http = require('node:http');
const React = require('react');
const TestRenderer = require('react-test-renderer');
const { assert, read } = require('./helpers');
const createSubmissionService = require('../server/services/submission-service');
const serverPlugin = require('../server');

const calls = [];
const gateway = {
  async createDraft(draftInput, idempotencyKey) {
    calls.push({ path: '/posts', draftInput, idempotencyKey });
    return { headers: { 'request-id': 'fixture-draft' }, body: { data: { id: 301, status: 'draft', version: 1 } } };
  },
  async publish(postId, version, idempotencyKey) {
    calls.push({ path: `/posts/${postId}/publish`, body: { version }, idempotencyKey });
    return { headers: { 'request-id': 'fixture-publish' }, body: { data: { id: 401, status: 'queued' } } };
  },
};

const service = createSubmissionService({ gateway, installId: 'install-abc' });

(async () => {
  const result = await service.submitEntry({
    id: 42,
    title: 'Title',
    body: '<p>Body</p>',
    updatedAt: '2026-07-21T01:00:00.000Z',
  }, {
    contentType: 'api::article.article',
    publicUrl: 'https://example.test/title',
    accountIds: ['101'],
    groupIds: [],
    mediaIds: [],
    shortenLinks: true,
    addSource: true,
  }, {
    hasPermission: true,
    csrfValid: true,
    action: 'publish',
  });

  assert.equal(result.postId, 301);
  assert.equal(result.jobId, 401);
  assert.equal(calls[0].idempotencyKey, 'cms:install-abc:api--article.article:42:2026-07-21T01-00-00.000Z:draft');
  assert.equal(calls[1].idempotencyKey, 'cms:install-abc:api--article.article:42:2026-07-21T01-00-00.000Z:publish');
  assert.deepEqual(calls[1].body, { version: 1 });
  assert.equal(result.audit.requestId, 'fixture-publish');
  assert.deepEqual(Object.keys(calls[0].draftInput).sort(), [
    'account_ids', 'content', 'group_ids', 'link', 'media_ids', 'options', 'title',
  ]);
  assert.deepEqual(calls[0].draftInput.options, { tracking: { shorten_links: true, add_source: true } });

  await assert.rejects(() => service.submitEntry({ id: 42 }, {}, { hasPermission: false, csrfValid: true }), /vedismm_permission_denied/);
  await assert.rejects(() => service.submitEntry({ id: 42 }, {}, { hasPermission: true, csrfValid: false }), /vedismm_invalid_csrf/);

  const gatewaySource = read('server/services/vedismm-gateway.js');
  assert.ok(gatewaySource.includes('Authorization'));
  assert.ok(gatewaySource.includes('Idempotency-Key'));
  assert.ok(gatewaySource.includes('process.env.VEDISMM_API_TOKEN'));

  let stored = { shortenLinks: true, addSource: true };
  let received;
  const fakeApi = http.createServer((request, response) => {
    let raw = '';
    request.on('data', (chunk) => { raw += chunk; });
    request.on('end', () => {
      received = { url: request.url, authorization: request.headers.authorization, body: JSON.parse(raw) };
      response.writeHead(200, { 'Content-Type': 'application/json', 'Request-Id': 'fake-http' });
      response.end(JSON.stringify({ data: { id: 501, status: 'draft', version: 1 } }));
    });
  });
  await new Promise((resolve) => fakeApi.listen(0, '127.0.0.1', resolve));
  const address = fakeApi.address();
  let registeredActions;
  const permissionService = { actionProvider: { async registerMany(actions) { registeredActions = actions; } } };
  const strapi = {
    service(name) { assert.equal(name, 'admin::permission'); return permissionService; },
    entityService: { async findOne() { return { id: 77, title: 'Native route', body: 'https://e.test/x' }; } },
    store() {
      return {
        async get(options) { assert.deepEqual(options, { key: 'tracking' }); return stored; },
        async set({ key, value }) { assert.equal(key, 'tracking'); stored = value; },
      };
    },
  };
  strapi.config = { get(key) {
    if (key === 'plugin::vedismm') return {
      apiBaseUrl: `http://127.0.0.1:${address.port}/api/v1`,
      apiToken: 'configured-token',
      installId: 'native-strapi',
    };
    return undefined;
  } };
  const gatewayService = serverPlugin.services['vedismm-gateway']({ strapi });
  const submission = serverPlugin.services['submission-service']({ strapi, gateway: gatewayService });
  const controller = serverPlugin.controllers.vedismm({ strapi, submissionService: submission });
  await serverPlugin.bootstrap({ strapi });
  assert.deepEqual(registeredActions.map((action) => action.uid), ['settings.read', 'settings.update', 'submit']);
  const ctx = {
    state: { user: { id: 9 } },
    request: { headers: { 'x-csrf-token': 'native' }, body: { contentType: 'api::article.article', entryId: 77, selection: {} } },
  };
  await controller.submit(ctx);
  assert.equal(received.url, '/api/v1/posts');
  assert.equal(received.authorization, 'Bearer configured-token');
  assert.deepEqual(Object.keys(received.body).sort(), [
    'account_ids', 'content', 'group_ids', 'link', 'media_ids', 'options', 'title',
  ]);
  assert.deepEqual(received.body.options, { tracking: { shorten_links: true, add_source: true } });
  assert.equal(ctx.body.postId, 501);
  await new Promise((resolve) => fakeApi.close(resolve));

  const denied = { state: {}, request: { headers: {}, body: {} }, throw(status, code) { throw new Error(`${status}:${code}`); } };
  await assert.rejects(() => controller.submit(denied), /403:vedismm_permission_denied/);

  const settingsPut = {
    state: { user: { id: 9 } }, request: { body: { shortenLinks: false, addSource: true } },
  };
  await controller.updateSettings(settingsPut);
  assert.deepEqual(settingsPut.body, { shortenLinks: false, addSource: false });
  const settingsGet = { state: { user: { id: 9 } } };
  await controller.getSettings(settingsGet);
  assert.deepEqual(settingsGet.body, { shortenLinks: false, addSource: false });

  const { TrackingSettingsPage } = require('../admin/src/pages/TrackingSettings');
  let saved;
  let renderer;
  await TestRenderer.act(async () => {
    renderer = TestRenderer.create(React.createElement(TrackingSettingsPage, {
      loadSettings: async () => ({ shortenLinks: true, addSource: true }),
      saveSettings: async (value) => { saved = value; },
    }));
  });
  const inputs = renderer.root.findAllByType('input');
  const helpText = renderer.root.findAllByType('p').map((node) => node.children.join(' ')).join(' ');
  assert.ok(helpText.includes('non-empty utm_source'));
  assert.ok(helpText.includes('exactly one utm_term=<network>'));
  assert.ok(helpText.includes('непустой utm_source'));
  assert.ok(helpText.includes('ровно одним utm_term=<network>'));
  assert.equal(inputs.length, 2);
  assert.equal(inputs[0].props.checked, true);
  assert.equal(inputs[1].props.checked, true);
  assert.equal(inputs[1].props.disabled, false);
  assert.ok(inputs[0].props['aria-describedby']);
  await TestRenderer.act(async () => { inputs[0].props.onChange({ target: { checked: false } }); });
  const clamped = renderer.root.findAllByType('input');
  assert.equal(clamped[1].props.checked, false);
  assert.equal(clamped[1].props.disabled, true);
  const form = renderer.root.findByType('form');
  await TestRenderer.act(async () => { await form.props.onSubmit({ preventDefault() {} }); });
  assert.deepEqual(saved, { shortenLinks: false, addSource: false });

  console.log('Strapi submission tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
