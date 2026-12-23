'use strict';

const { ApiError } = require('./vedismm-gateway');
const mapper = require('./content-mapper');
const idempotency = require('./idempotency');

module.exports = function createSubmissionService({ gateway, installId = 'strapi' }) {
  async function submitEntry(entry, options = {}, context = {}) {
    if (context.hasPermission !== true) {
      throw new Error('vedismm_permission_denied');
    }
    if (context.csrfValid !== true) {
      throw new Error('vedismm_invalid_csrf');
    }

    const version = entry.updatedAt || entry.publishedAt || '1';
    const draftInput = mapper.fromEntry(entry, options);
    const account = process.env.VEDISMM_VK_ACCOUNT_ID;
    if (account) {
      const ids = options.accountIds ?? options.account_ids ?? [];
      const groups = options.groupIds ?? options.group_ids ?? [];
      const unassignedDraft = Array.isArray(ids) && ids.length === 0 && (context.action ?? 'draft') === 'draft';
      if (!/^[1-9][0-9]{0,9}$/.test(account) || Number(account) > 4294967295
        || !Array.isArray(groups) || groups.length || !Array.isArray(ids)
        || (!unassignedDraft && (ids.length !== 1 || (ids[0] !== account && ids[0] !== Number(account))))) {
        throw new ApiError(403, { code: 'community_token_restricted' });
      }
      draftInput.account_ids = [Number(account)];
    }
    const accountKey = account ? ':vk-' + account : '';
    const draftKey = idempotency.forAction(installId, options.contentType || 'unknown', entry.id, version, 'draft') + accountKey
      + (draftInput.vk_message_button ? ':vk-message' : '');
    const draftResponse = await gateway.createDraft(draftInput, draftKey);
    const postId = draftResponse.body?.data?.id || 0;
    const postVersion = draftResponse.body?.data?.version || 1;
    const result = {
      postId,
      jobId: null,
      status: draftResponse.body?.data?.status || 'draft',
      audit: {
        requestId: draftResponse.headers?.['request-id'] || null,
      },
    };

    if (context.action === 'publish') {
      const publishKey = idempotency.forAction(installId, options.contentType || 'unknown', entry.id, version, 'publish') + accountKey;
      const publishResponse = await gateway.publish(postId, postVersion, publishKey);
      result.jobId = publishResponse.body?.data?.id || 0;
      result.status = publishResponse.body?.data?.status || 'queued';
      result.audit.requestId = publishResponse.headers?.['request-id'] || result.audit.requestId;
    }

    return result;
  }

  return { submitEntry };
};
