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
  const scoped = (options = {}) => service.submitEntry({ id: 42 }, options, { hasPermission: true, csrfValid: true });
  try {
    process.env.VEDISMM_VK_ACCOUNT_ID = '42';
    await scoped();
    await scoped();
    process.env.VEDISMM_VK_ACCOUNT_ID = '43';
    await scoped();
    assert.deepEqual(calls[0].draftInput.account_ids, [42]);
    assert.deepEqual(calls[2].draftInput.account_ids, [43]);
    assert.equal(calls[0].idempotencyKey, calls[1].idempotencyKey);
    assert.notEqual(calls[0].idempotencyKey, calls[2].idempotencyKey);
    await assert.rejects(scoped({ accountIds: [42] }), { code: 'community_token_restricted' });
    await assert.rejects(scoped({ groupIds: [42] }), { code: 'community_token_restricted' });
    process.env.VEDISMM_VK_ACCOUNT_ID = '42x';
    await assert.rejects(scoped(), { code: 'community_token_restricted' });
    assert.equal(calls.length, 3);
  } finally {
    delete process.env.VEDISMM_VK_ACCOUNT_ID;
    calls.length = 0;
  }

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
      received = { url: request.url, authorization: request.headers.authorization, client: request.headers['x-vedismm-client'], body: JSON.parse(raw) };
      response.writeHead(200, { 'Content-Type': 'application/json', 'Request-Id': 'fake-http' });
      response.end(JSON.stringify({ data: { id: 501, status: 'draft', version: 1 } }));
    });
  });
  await new Promise((resolve) => fakeApi.listen(0, '127.0.0.1', resolve));
  const address = fakeApi.address();
  let registeredActions;
  const permissionService = { actionProvider: { async registerMany(actions) { registeredActions = actions; } } };
  let readable = true;
  const strapi = {
    plugin(name) {
      return { service(id) {
        if (name === 'vedismm' && id === 'vedismm-gateway') return gatewayService;
        assert.equal(name, 'content-manager');
        assert.equal(id, 'permission-checker');
        return { create: () => ({
          cannot: { read: () => !readable },
          async sanitizeOutput(item) { return { ...item, title: 'Allowed' }; },
        }) };
      } };
    },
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
    state: { user: { id: 9 }, userAbility: {} },
    throw(status, code) { throw new Error(status + ':' + code); },
    request: { headers: { 'x-csrf-token': 'native' }, body: { contentType: 'api::article.article', entryId: 77, selection: {} } },
  };
  await controller.submit(ctx);
  assert.equal(received.url, '/api/v1/posts');
  assert.equal(received.client, 'plugin-strapi');
  assert.equal(received.authorization, 'Bearer configured-token');
  assert.deepEqual(Object.keys(received.body).sort(), [
    'account_ids', 'content', 'group_ids', 'link', 'media_ids', 'options', 'title',
  ]);
  assert.deepEqual(received.body.options, { tracking: { shorten_links: true, add_source: true } });
  assert.equal(ctx.body.postId, 501);
  assert.equal(received.body.title, 'Allowed');
  readable = false;
  await assert.rejects(() => controller.submit(ctx), /403:vedismm_permission_denied/);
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
  assert.deepEqual(settingsGet.body, { shortenLinks: false, addSource: false, tokenConfigured: true });

  const { TrackingSettingsPage } = require('../admin/src/pages/TrackingSettings');
  const ui = { Box: 'div', Button: 'button', Checkbox: 'checkbox', Typography: 'typography' };
  const render = async (props) => {
    let renderer;
    await TestRenderer.act(async () => {
      renderer = TestRenderer.create(React.createElement(TrackingSettingsPage, { ui, canUpdate: true, ...props }));
    });
    return renderer;
  };
  const loadSettings = async () => ({ shortenLinks: true, addSource: true, tokenConfigured: true });
  for (const locale of ['en', 'ru-RU']) {
    let saved;
    const ru = locale === 'ru-RU';
    const view = await render({ locale, loadSettings, saveSettings: async (value) => { saved = value; } });
    const root = view.root;
    const text = () => JSON.stringify(view.toJSON());
    assert.match(text(), ru ? /ВедиSMM/ : /VediSMM/);
    assert.doesNotMatch(text(), ru ? /VediSMM|Shorten links/ : /ВедиSMM|Сокращать ссылки/);
    assert.match(text(), /utm_source.*utm_term/);
    assert.equal(root.findByType('main').props.lang, ru ? 'ru' : 'en');
    const [button, ...inputs] = root.findAllByType('checkbox');
    assert.equal(button.props.checked, false);
    await TestRenderer.act(async () => { button.props.onCheckedChange(true); });
    assert.equal(inputs.length, 2);
    assert.equal(inputs[0].props.checked, true);
    assert.equal(inputs[1].props.checked, true);
    assert.equal(inputs[1].props.disabled, false);
    assert.ok(inputs[0].props['aria-describedby']);
    await TestRenderer.act(async () => { inputs[0].props.onCheckedChange(false); });
    assert.equal(inputs[1].props.checked, false);
    assert.equal(inputs[1].props.disabled, true);
    await TestRenderer.act(async () => { await root.findByType('form').props.onSubmit({ preventDefault() {} }); });
    assert.deepEqual(saved, { shortenLinks: false, addSource: false, vkMessageButton: true });
    assert.match(text(), ru ? /Настройки сохранены/ : /Settings saved/);
    await TestRenderer.act(async () => { inputs[0].props.onCheckedChange(true); });
    assert.doesNotMatch(text(), /Настройки сохранены|Settings saved/);
  }
  let loads = 0;
  const failed = await render({
    locale: 'ru',
    loadSettings: async () => {
      if (!loads++) throw new Error('sensitive');
      return { shortenLinks: false, addSource: false, tokenConfigured: false };
    },
    saveSettings: async () => { throw new Error('sensitive'); },
  });
  assert.match(JSON.stringify(failed.toJSON()), /Не удалось загрузить/);
  assert.ok(failed.root.findAllByType('checkbox').every((node) => node.props.disabled));
  await TestRenderer.act(async () => { failed.root.findByType('button').props.onClick(); });
  assert.match(JSON.stringify(failed.toJSON()), /VEDISMM_API_TOKEN/);
  await TestRenderer.act(async () => { await failed.root.findByType('form').props.onSubmit({ preventDefault() {} }); });
  assert.match(JSON.stringify(failed.toJSON()), /Не удалось сохранить/);
  assert.doesNotMatch(JSON.stringify(failed.toJSON()), /sensitive/);
  const readOnly = await render({ loadSettings, canUpdate: false });
  assert.equal(readOnly.root.findAllByType('button').length, 0);
  assert.ok(readOnly.root.findAllByType('checkbox').every((node) => node.props.disabled));

  console.log('Strapi submission tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
