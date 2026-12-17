'use strict';

function normalizeText(value) {
  const text = String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return text;
}

function ids(values) {
  return [...new Set((values || [])
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isInteger(value) && value > 0))];
}

function fromEntry(entry, options = {}) {
  const title = normalizeText(entry.title || entry.name || entry.slug || `Strapi entry ${entry.id}`);
  const content = normalizeText(entry.body || entry.content || entry.description || title);
  return {
    title,
    content,
    link: options.publicUrl || null,
    account_ids: ids(options.accountIds || options.account_ids || []),
    group_ids: ids(options.groupIds || options.group_ids || []),
    media_ids: ids(options.mediaIds || options.media_ids || []),
    ...((options.vkMessageButton ?? options.vk_message_button) === true ? { vk_message_button: true } : {}),
    options: {
      tracking: normalizeTracking(options),
    },
  };
}

function normalizeTracking(options = {}) {
  const shortenLinks = (options.shortenLinks ?? options.shorten_links) === true;
  const addSource = shortenLinks && (options.addSource ?? options.add_source) === true;
  return { shorten_links: shortenLinks, add_source: addSource };
}

module.exports = { fromEntry, normalizeText, ids, normalizeTracking };
