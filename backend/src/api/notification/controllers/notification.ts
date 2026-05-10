import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::notification.notification', ({ strapi }) => ({
  async findMine(ctx: any) {
    const userId = ctx.state.user.id;
    const isRead = ctx.query.is_read;
    const where: any = { user: userId };
    if (isRead !== undefined) {
      where.is_read = isRead === 'true';
    }

    const notifications = await strapi.db.query('api::notification.notification').findMany({
      where,
      orderBy: { createdAt: 'desc' },
      limit: 50,
    });
    return ctx.send({ data: notifications });
  },

  async markRead(ctx: any) {
    const { id } = ctx.params;
    const userId = ctx.state.user.id;
    const notif = await strapi.db.query('api::notification.notification').findOne({
      where: { id: Number(id) },
      populate: ['user'],
    });
    if (!notif) return ctx.notFound();
    if (notif.user?.id !== userId) return ctx.forbidden();
    await strapi.db.query('api::notification.notification').update({
      where: { id: Number(id) },
      data: { is_read: true },
    });
    return ctx.send({ message: 'Marked as read' });
  },

  async markAllRead(ctx: any) {
    const userId = ctx.state.user.id;
    await strapi.db.query('api::notification.notification').updateMany({
      where: { user: userId, is_read: false },
      data: { is_read: true },
    });
    return ctx.send({ message: 'All marked as read' });
  },
}));
