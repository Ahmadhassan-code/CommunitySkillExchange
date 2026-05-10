export default {
  routes: [
    {
      method: 'GET',
      path: '/notifications/mine',
      handler: 'notification.findMine',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT',
      path: '/notifications/:id/read',
      handler: 'notification.markRead',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT',
      path: '/notifications/read-all',
      handler: 'notification.markAllRead',
      config: { policies: [], middlewares: [] },
    },
  ],
};
