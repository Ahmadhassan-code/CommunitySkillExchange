export default {
  routes: [
    {
      method: 'GET' as const,
      path: '/admin-users',
      handler: 'admin-users.list',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT' as const,
      path: '/admin-users/:id/suspend',
      handler: 'admin-users.suspend',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT' as const,
      path: '/admin-users/:id/unsuspend',
      handler: 'admin-users.unsuspend',
      config: { policies: [], middlewares: [] },
    },
  ],
};
