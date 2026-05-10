export default {
  routes: [
    {
      method: 'GET',
      path: '/messages/inbox',
      handler: 'message.inbox',
      config: { policies: [], middlewares: [] },
    },
    {
      method: 'GET',
      path: '/messages/conversation/:otherId',
      handler: 'message.conversation',
      config: { policies: [], middlewares: [] },
    },
  ],
};
