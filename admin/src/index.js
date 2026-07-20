'use strict';

module.exports = {
  register(app) {
    app.addMenuLink({
      to: '/plugins/vedismm',
      icon: 'paperPlane',
      intlLabel: {
        id: 'vedismm.plugin.name',
        defaultMessage: 'VediSMM',
      },
      Component: async () => ({ default: () => null }),
      permissions: [],
    });
  },
  bootstrap() {},
};
