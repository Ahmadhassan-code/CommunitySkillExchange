import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::skill-offer.skill-offer', ({ strapi }) => ({
  async create(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const user = ctx.state.user;
    const body = ctx.request.body.data ?? {};

    const offer = await strapi.db.query('api::skill-offer.skill-offer').create({
      data: {
        ...body,
        user: user.id,
        status: 'pending',
      },
      populate: ['user'],
    });

    const savedTitle = offer?.title ?? body?.title ?? 'Unknown';

    const admins = await strapi.db.query('plugin::users-permissions.user').findMany({
      where: { role: { type: 'admin' } },
    });
    for (const admin of admins) {
      try {
        await strapi.db.query('api::notification.notification').create({
          data: {
            user: admin.id,
            type: 'new_skill_offer',
            message: `New skill offer "${savedTitle}" is awaiting approval.`,
            is_read: false,
          },
        });
      } catch (e) {
        strapi.log.warn('Failed to create admin notification for new skill offer', e);
      }
    }

    return ctx.send({ data: offer, meta: {} });
  },

  async approve(ctx: any) {
    const currentUser = ctx.state.user;
    if (!currentUser) return ctx.unauthorized();
    const withRole = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: currentUser.id },
      populate: ['role'],
    });
    if (withRole?.role?.type !== 'admin') return ctx.forbidden();

    const { id } = ctx.params;
    const offer = await strapi.db.query('api::skill-offer.skill-offer').findOne({
      where: { id: Number(id) },
      populate: ['user'],
    });
    if (!offer) return ctx.notFound('Skill offer not found');
    if (offer.status !== 'pending') return ctx.badRequest('Offer is not pending');

    await strapi.db.query('api::skill-offer.skill-offer').update({
      where: { id: Number(id) },
      data: { status: 'approved' },
    });

    if (!offer.user) {
      strapi.log.warn(`Skill offer ${id} has no associated user`);
      return ctx.send({ message: 'Approved' });
    }

    try {
      await strapi.plugins['email'].services.email.send({
        to: offer.user.email,
        subject: 'Your skill offer was approved',
        text: `Great news! Your skill offer "${offer.title}" has been approved and is now visible to others.`,
      });
    } catch (e) {

      strapi.log.warn('Failed to send approval email', e);
    }

    await strapi.db.query('api::notification.notification').create({
      data: {
        user: offer.user.id,
        type: 'skill_approved',
        message: `Your skill offer "${offer.title}" was approved.`,
        is_read: false,
      },
    });

    return ctx.send({ message: 'Approved' });
  },

  async reject(ctx: any) {
    const currentUser = ctx.state.user;
    if (!currentUser) return ctx.unauthorized();
    const withRole = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: currentUser.id },
      populate: ['role'],
    });
    if (withRole?.role?.type !== 'admin') return ctx.forbidden();

    const { id } = ctx.params;
    const offer = await strapi.db.query('api::skill-offer.skill-offer').findOne({
      where: { id: Number(id) },
      populate: ['user'],
    });
    if (!offer) return ctx.notFound('Skill offer not found');
    if (offer.status !== 'pending') return ctx.badRequest('Offer is not pending');

    await strapi.db.query('api::skill-offer.skill-offer').update({
      where: { id: Number(id) },
      data: { status: 'rejected' },
    });

    if (!offer.user) {
      strapi.log.warn(`Skill offer ${id} has no associated user`);
      return ctx.send({ message: 'Rejected' });
    }

    try {
      await strapi.plugins['email'].services.email.send({
        to: offer.user.email,
        subject: 'Your skill offer was not approved',
        text: `Unfortunately, your skill offer "${offer.title}" was not approved. Please review our guidelines and try again.`,
      });
    } catch (e) {
      strapi.log.warn('Failed to send rejection email', e);
    }

    await strapi.db.query('api::notification.notification').create({
      data: {
        user: offer.user.id,
        type: 'skill_rejected',
        message: `Your skill offer "${offer.title}" was rejected.`,
        is_read: false,
      },
    });

    return ctx.send({ message: 'Rejected' });
  },

  async report(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const { id } = ctx.params;
    const offer = await strapi.db.query('api::skill-offer.skill-offer').findOne({
      where: { id: Number(id) },
      populate: ['user'],
    });
    if (!offer) return ctx.notFound('Skill offer not found');
    if (offer.user?.id === ctx.state.user.id) return ctx.badRequest('Cannot report your own offer');

    await strapi.db.query('api::skill-offer.skill-offer').update({
      where: { id: Number(id) },
      data: { is_reported: true },
    });

    return ctx.send({ message: 'Reported' });
  },
}));
