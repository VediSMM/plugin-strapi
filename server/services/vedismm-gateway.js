'use strict';

module.exports = function createGateway({ baseUrl = 'https://vedismm.ru/api/v1', token = process.env.VEDISMM_API_TOKEN || '' } = {}) {
  async function request(path, body, idempotencyKey) {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`vedismm_http_${response.status}`);
    }
    return {
      headers: {
        'request-id': response.headers.get('Request-Id'),
      },
      body: await response.json(),
    };
  }

  return {
    createDraft(draftInput, idempotencyKey) {
      return request('/posts', draftInput, idempotencyKey);
    },
    publish(postId, version, idempotencyKey) {
      return request(`/posts/${postId}/publish`, { version }, idempotencyKey);
    },
  };
};
