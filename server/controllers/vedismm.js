'use strict';

const { ApiError } = require('../services/vedismm-gateway');
const { normalizeTracking } = require('../services/content-mapper');

module.exports = ({ strapi, submissionService = strapi.plugin('vedismm').service('submission-service') }) => ({
  async submit(ctx) {
    if (!ctx.state.user) {
      ctx.throw(403, 'vedismm_permission_denied');
    }
    const csrfToken = ctx.request.headers['x-csrf-token'] || ctx.request.body?.csrfToken;
    if (!csrfToken) {
      ctx.throw(400, 'vedismm_invalid_csrf');
    }

    const { contentType, entryId, action = 'draft', selection = {}, publicUrl } = ctx.request.body || {};
    if (typeof contentType !== 'string' || !contentType.startsWith('api::') || !ctx.state.userAbility) {
      ctx.throw(403, 'vedismm_permission_denied');
    }
    const checker = strapi.plugin('content-manager').service('permission-checker').create({
      userAbility: ctx.state.userAbility, model: contentType,
    });
    if (checker.cannot.read()) ctx.throw(403, 'vedismm_permission_denied');
    const original = await strapi.entityService.findOne(contentType, entryId, { populate: '*' });
    if (!original) ctx.throw(404, 'vedismm_entry_not_found');
    if (checker.cannot.read(original)) ctx.throw(403, 'vedismm_permission_denied');
    const entry = await checker.sanitizeOutput(original);

    const saved = await readSettings(strapi);
    const tracking = normalizeTracking({
      shortenLinks: own(selection, 'shortenLinks', 'shorten_links') ? selection.shortenLinks ?? selection.shorten_links : saved.shortenLinks,
      addSource: own(selection, 'addSource', 'add_source') ? selection.addSource ?? selection.add_source : saved.addSource,
    });
    try {
      ctx.body = await submissionService.submitEntry(entry, {
        contentType,
        publicUrl,
        accountIds: selection.accountIds || selection.account_ids || [],
        groupIds: selection.groupIds || selection.group_ids || [],
        ...((selection.vkMessageButton ?? selection.vk_message_button ?? saved.vkMessageButton) === true
          ? { vkMessageButton: true } : {}),
        mediaIds: selection.mediaIds || selection.media_ids || [],
        shortenLinks: tracking.shorten_links,
        addSource: tracking.add_source,
      }, {
        hasPermission: true,
        csrfValid: true,
        action,
      });
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      ctx.status = error.code === 'community_token_restricted' ? 403 : error.code === 'inactive_account' ? 422 : 502;
      ctx.body = { error: error.toResponse() };
    }
  },

  async getSettings(ctx) {
    requireAdmin(ctx);
    const gateway = strapi.plugin('vedismm').service('vedismm-gateway');
    ctx.body = { ...await readSettings(strapi), tokenConfigured: gateway.configured };
  },

  async updateSettings(ctx) {
    requireAdmin(ctx);
    const tracking = normalizeTracking(ctx.request.body || {});
    const value = { shortenLinks: tracking.shorten_links, addSource: tracking.add_source,
      ...(ctx.request.body?.vkMessageButton === true ? { vkMessageButton: true } : {}) };
    await strapi.store({ type: 'plugin', name: 'vedismm' }).set({ key: 'tracking', value });
    ctx.body = value;
  },
});

function own(value, camel, snake) {
  return Object.prototype.hasOwnProperty.call(value, camel) || Object.prototype.hasOwnProperty.call(value, snake);
}

function requireAdmin(ctx) {
  if (!ctx.state.user) ctx.throw(403, 'vedismm_permission_denied');
}

async function readSettings(strapi) {
  const stored = await strapi.store({ type: 'plugin', name: 'vedismm' }).get({ key: 'tracking' });
  const tracking = normalizeTracking(stored || {});
  return { shortenLinks: tracking.shorten_links, addSource: tracking.add_source,
    ...(stored?.vkMessageButton === true ? { vkMessageButton: true } : {}) };
}
