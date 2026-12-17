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
