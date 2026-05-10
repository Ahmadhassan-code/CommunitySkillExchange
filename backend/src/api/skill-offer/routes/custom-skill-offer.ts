export default {
  routes: [
    {
      method: 'PUT',
      path: '/skill-offers/:id/approve',
      handler: 'skill-offer.approve',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT',
      path: '/skill-offers/:id/reject',
      handler: 'skill-offer.reject',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'PUT',
      path: '/skill-offers/:id/report',
      handler: 'skill-offer.report',
      config: { policies: [], middlewares: [] },
    },
  ],
};
