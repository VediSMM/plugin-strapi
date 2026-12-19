'use strict';

class VediSmmHttpError extends Error {
  constructor(status, problem) {
    const inactive = problem?.code === 'inactive_account';
    const unavailable = problem?.code === 'provider_unavailable';
    const fallback = status === 429
      ? 'VediSMM request limit reached. Pause requests and check https://vedismm.ru/app/api.'
      : "VediSMM rejected the request (HTTP " + status + ").";
    const message = inactive
      ? 'Check the connected social account and reconnect it if requested.'
      : status === 401
        ? 'VediSMM rejected the API token. Update it in the integration settings.'
        : status === 403
          ? 'VediSMM denied the operation. Check the API token permissions.'
          : unavailable
            ? 'VediSMM could not reach the social network. It is temporarily unavailable.'
            : fallback;
    super(message);
    this.status = status;
    this.code = inactive
      ? 'inactive_account'
      : unavailable
        ? 'provider_unavailable'
        : status === 401
          ? 'invalid_token'
          : status === 403
            ? 'insufficient_scope'
            : status === 429 ? 'rate_limit_exceeded' : 'vedismm_http_error';
    this.actionUrl = inactive ? 'https://vedismm.ru/app/accounts' : null;
  }

  toResponse() {
    return {
      code: this.code,
      detail: this.message,
      actionUrl: this.actionUrl,
    };
  }
}

module.exports = function createGateway({ baseUrl = 'https://vedismm.ru/api/v1', token = process.env.VEDISMM_API_TOKEN || '' } = {}) {
  const configured = typeof token === 'string' && token.trim().length > 0;
  async function request(path, body, idempotencyKey) {
    if (!configured) throw new VediSmmHttpError(401);
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
      method: 'POST',
      redirect: 'error',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-VediSMM-Client': 'plugin-strapi',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const problem = await response.json().catch(() => null);
      throw new VediSmmHttpError(response.status, problem);
    }
    return {
      headers: {
        'request-id': response.headers.get('Request-Id'),
      },
      body: await response.json(),
    };
  }

  return {
    configured,
    createDraft(draftInput, idempotencyKey) {
      return request('/posts', draftInput, idempotencyKey);
    },
    publish(postId, version, idempotencyKey) {
      return request(`/posts/${postId}/publish`, { version }, idempotencyKey);
    },
  };
};

module.exports.ApiError = VediSmmHttpError;
