import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::message.message', ({ strapi }) => ({
  async create(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();
    const sender = ctx.state.user;
    const { content, receiver } = ctx.request.body.data ?? {};

    const message = await strapi.db.query('api::message.message').create({
      data: {
        content,
        receiver: receiver ? Number(receiver) : null,
        sender: sender.id,
        timestamp: new Date().toISOString(),
        is_read: false,
      },
      populate: ['sender', 'receiver'],
    });

    const receiverId = receiver ? Number(receiver) : null;
    if (receiverId) {
      try {
        await strapi.db.query('api::notification.notification').create({
          data: { user: receiverId, type: 'new_message', message: `New message from ${sender.username}`, is_read: false },
        });
      } catch (e) {
        strapi.log.warn('Failed to create message notification', e);
      }
    }

    return ctx.send({ data: message });
  },

  async conversation(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();
    const currentUserId = ctx.state.user.id;
    const { otherId } = ctx.params;

    const messages = await strapi.db.query('api::message.message').findMany({
      where: {
        $or: [
          { sender: { id: currentUserId }, receiver: { id: Number(otherId) } },
          { sender: { id: Number(otherId) }, receiver: { id: currentUserId } },
        ],
      },
      populate: ['sender', 'receiver'],
      orderBy: { timestamp: 'asc' },
    });


    try {
      await strapi.db.query('api::message.message').updateMany({
        where: { sender: { id: Number(otherId) }, receiver: { id: currentUserId }, is_read: false },
        data: { is_read: true },
      });
    } catch (e) {
      strapi.log.warn('Failed to mark messages as read', e);
    }

    return ctx.send({ data: messages });
  },

  async inbox(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();
    const userId = ctx.state.user.id;

    const sent = await strapi.db.query('api::message.message').findMany({
      where: { sender: { id: userId } },
      populate: ['receiver'],
      orderBy: { timestamp: 'desc' },
    });
    const received = await strapi.db.query('api::message.message').findMany({
      where: { receiver: { id: userId } },
      populate: ['sender'],
      orderBy: { timestamp: 'desc' },
    });


    const contactMap = new Map<number, any>();
    const all = [
      ...sent.filter(m => m.receiver).map(m => ({ user: m.receiver, msg: m })),
      ...received.filter(m => m.sender).map(m => ({ user: m.sender, msg: m })),
    ];
    for (const { user, msg } of all) {
      const existing = contactMap.get(user.id);
      if (!existing || new Date(msg.timestamp) > new Date(existing.lastMessage.timestamp)) {
        contactMap.set(user.id, { user, lastMessage: msg });
      }
    }

    return ctx.send({ data: Array.from(contactMap.values()) });
  },
}));
