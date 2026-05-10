export default {
  routes: [
    {
      method: 'PUT',
      path: '/sessions/:id/accept',
      handler: 'session.accept',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT',
      path: '/sessions/:id/reject',
      handler: 'session.reject',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT',
      path: '/sessions/:id/cancel',
      handler: 'session.cancel',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT',
      path: '/sessions/:id/complete',
      handler: 'session.complete',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'GET',
      path: '/sessions/pending',
      handler: 'session.pending',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'GET',
      path: '/sessions/upcoming',
      handler: 'session.upcoming',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'GET',
      path: '/sessions/past',
      handler: 'session.past',
      config: { policies: [], middlewares: [] },
    },
  ],
};
