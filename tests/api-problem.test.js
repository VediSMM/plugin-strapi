'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const createGateway = require('../server/services/vedismm-gateway');

test('reports the next action for an inactive account without exposing API details', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    code: 'inactive_account',
    detail: 'private detail',
  }), { status: 422 }));
  await assert.rejects(createGateway({ token: 'test' }).publish(17, 2, 'key'), (err) => {
    assert.equal(err.code, 'inactive_account');
    assert.equal(err.status, 422);
    assert.equal(err.actionUrl, 'https://vedismm.ru/app/accounts');
    assert.doesNotMatch(err.message, /private detail/);
    return true;
  });
});

test('does not send any content without a server credential', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected request'); });
  const gateway = createGateway({ token: '  ' });
  assert.equal(gateway.configured, false);
  await assert.rejects(gateway.createDraft({}, 'key'), { code: 'invalid_token' });
  assert.equal(fetch.mock.callCount(), 0);
});

test('audience report is an authenticated read with no write headers', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://vedismm.ru/api/v1/analytics/audience-report?days=7&page=2&account_id=42');
    assert.equal(options.method, 'GET');
    assert.equal(options.body, undefined);
    assert.equal(options.headers.Authorization, 'Bearer test');
    assert.equal(options.headers['Idempotency-Key'], undefined);
    return new Response(JSON.stringify({ data: { total: 0 } }));
  });
  const gateway = createGateway({ token: 'test' });
  assert.equal((await gateway.getAudienceReport(7, 42, 2)).body.data.total, 0);
  assert.throws(() => gateway.getAudienceReport(8), RangeError);
});
