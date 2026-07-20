'use strict';

module.exports = ({ strapi, submissionService }) => ({
  async submit(ctx) {
    if (!ctx.state.user) {
      ctx.throw(403, 'vedismm_permission_denied');
    }
    const csrfToken = ctx.request.headers['x-csrf-token'] || ctx.request.body?.csrfToken;
    if (!csrfToken) {
      ctx.throw(400, 'vedismm_invalid_csrf');
    }

    const { contentType, entryId, action = 'draft', selection = {}, publicUrl } = ctx.request.body || {};
    const entityService = strapi?.entityService;
    const entry = entityService
      ? await entityService.findOne(contentType, entryId, { populate: '*' })
      : { id: entryId };

    ctx.body = await submissionService.submitEntry(entry, {
      contentType,
      publicUrl,
      accountIds: selection.accountIds || selection.account_ids || [],
      groupIds: selection.groupIds || selection.group_ids || [],
      mediaIds: selection.mediaIds || selection.media_ids || [],
    }, {
      hasPermission: true,
      csrfValid: true,
      action,
    });
  },
});
