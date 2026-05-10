export default {
  routes: [
    {
      method: 'GET' as const,
      path: '/admin-stats',
      handler: 'admin-stats.stats',
      config: { policies: [], middlewares: [] },
    },
  ],
};
