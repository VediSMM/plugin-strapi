'use strict';

function sanitize(value) {
  return String(value || 'unknown').replace(/[^A-Za-z0-9._-]/g, '-');
}

function forAction(installId, contentType, entryId, version, action) {
  return `cms:${sanitize(installId)}:${sanitize(contentType)}:${sanitize(entryId)}:${sanitize(version)}:${sanitize(action)}`;
}

module.exports = { forAction };
