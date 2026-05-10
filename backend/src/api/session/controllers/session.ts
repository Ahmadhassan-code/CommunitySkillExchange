import { factories } from '@strapi/strapi';

const VALID_TRANSITIONS: Record<string, string[]> = {
  proposed: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: ['reviewed'],
  cancelled: [],
  reviewed: [],
};

async function createNotification(strapi: any, userId: number, type: string, message: string) {
  await strapi.db.query('api::notification.notification').create({
    data: { user: userId, type, message, is_read: false },
  });
}

export default factories.createCoreController('api::session.session', ({ strapi }) => ({
  async create(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const user = ctx.state.user;
    const { provider_id, skill_offer_id, proposed_date } = ctx.request.body.data ?? {};

    if (user.id === Number(provider_id)) {
      return ctx.badRequest('You cannot book a session with yourself');
    }

    const session = await strapi.db.query('api::session.session').create({
      data: {
        requester: user.id,
        provider: Number(provider_id),
        skill_offer: Number(skill_offer_id),
        proposed_date,
        session_status: 'proposed',
      },
      populate: ['requester', 'provider', 'skill_offer'],
    });

    const provider = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: Number(provider_id) },
    });

    if (provider) {
      try {
        await strapi.plugins['email'].services.email.send({
          to: provider.email,
          subject: 'New session proposed',
          text: `A new skill exchange session has been proposed for ${new Date(proposed_date).toLocaleString()}. Please log in to accept or reject it.`,
        });
      } catch (e) {
        strapi.log.warn('Failed to send session proposed email', e);
      }

      try {
        await createNotification(
          strapi,
          provider.id,
          'session_proposed',
          `A new session has been proposed for ${new Date(proposed_date).toLocaleString()}.`
        );
      } catch (e) {
        strapi.log.warn('Failed to create notification', e);
      }
    }

    return ctx.send({ data: session });
  },

  async accept(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const { id } = ctx.params;
    const session = await strapi.db.query('api::session.session').findOne({
      where: { id: Number(id) },
      populate: ['requester', 'provider'],
    });

    if (!session) return ctx.notFound('Session not found');

    if (!VALID_TRANSITIONS[session.session_status]?.includes('confirmed')) {
      return ctx.badRequest(`Cannot transition from '${session.session_status}' to 'confirmed'`);
    }

    if (ctx.state.user.id !== session.provider?.id) {
      return ctx.forbidden('Only the provider can accept a session');
    }

    await strapi.db.query('api::session.session').update({
      where: { id: Number(id) },
      data: { session_status: 'confirmed' },
    });

    if (!session.requester || !session.provider) {
      strapi.log.warn(`Session ${id} has null requester or provider`);
      return ctx.send({ message: 'Accepted' });
    }

    try {
      await createNotification(
        strapi,
        session.requester.id,
        'session_accepted',
        `Your session proposed for ${new Date(session.proposed_date).toLocaleString()} has been accepted.`
      );
    } catch (e) {
      strapi.log.warn('Failed to create notification', e);
    }

    try {
      await strapi.plugins['email'].services.email.send({
        to: session.requester.email,
        subject: 'Your session has been accepted',
        text: `Your skill exchange session proposed for ${new Date(session.proposed_date).toLocaleString()} has been accepted by the provider.`,
      });
    } catch (e) {
      strapi.log.warn('Failed to send session accepted email', e);
    }

    return ctx.send({ message: 'Accepted' });
  },

  async reject(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const { id } = ctx.params;
    const session = await strapi.db.query('api::session.session').findOne({
      where: { id: Number(id) },
      populate: ['requester', 'provider'],
    });

    if (!session) return ctx.notFound('Session not found');

    if (session.session_status !== 'proposed') {
      return ctx.badRequest("Can only reject a session that is still pending");
    }

    if (!VALID_TRANSITIONS[session.session_status]?.includes('cancelled')) {
      return ctx.badRequest(`Cannot transition from '${session.session_status}' to 'cancelled'`);
    }

    if (ctx.state.user.id !== session.provider?.id) {
      return ctx.forbidden('Only the provider can reject a session');
    }

    await strapi.db.query('api::session.session').update({
      where: { id: Number(id) },
      data: { session_status: 'cancelled' },
    });

    if (!session.requester || !session.provider) {
      strapi.log.warn(`Session ${id} has null requester or provider`);
      return ctx.send({ message: 'Rejected' });
    }

    try {
      await createNotification(
        strapi,
        session.requester.id,
        'session_rejected',
        `Your session proposed for ${new Date(session.proposed_date).toLocaleString()} has been rejected by the provider.`
      );
    } catch (e) {
      strapi.log.warn('Failed to create notification', e);
    }

    try {
      await strapi.plugins['email'].services.email.send({
        to: session.requester.email,
        subject: 'Your session was not accepted',
        text: `Unfortunately, your skill exchange session proposed for ${new Date(session.proposed_date).toLocaleString()} has been rejected by the provider.`,
      });
    } catch (e) {
      strapi.log.warn('Failed to send session rejected email', e);
    }

    return ctx.send({ message: 'Rejected' });
  },

  async cancel(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const { id } = ctx.params;
    const session = await strapi.db.query('api::session.session').findOne({
      where: { id: Number(id) },
      populate: ['requester', 'provider'],
    });

    if (!session) return ctx.notFound('Session not found');

    if (!VALID_TRANSITIONS[session.session_status]?.includes('cancelled')) {
      return ctx.badRequest(`Cannot transition from '${session.session_status}' to 'cancelled'`);
    }

    const userId = ctx.state.user.id;
    const isRequester = session.requester?.id === userId;
    const isProvider = session.provider?.id === userId;

    if (!isRequester && !isProvider) {
      return ctx.forbidden('Only the requester or provider can cancel a session');
    }

    await strapi.db.query('api::session.session').update({
      where: { id: Number(id) },
      data: { session_status: 'cancelled' },
    });

    if (!session.requester || !session.provider) {
      strapi.log.warn(`Session ${id} has null requester or provider`);
      return ctx.send({ message: 'Cancelled' });
    }


    const otherParty = isRequester ? session.provider : session.requester;
    const otherPartyId = otherParty.id;
    try {
      await createNotification(
        strapi,
        otherPartyId,
        'session_cancelled',
        `A session scheduled for ${new Date(session.proposed_date).toLocaleString()} has been cancelled.`
      );
    } catch (e) {
      strapi.log.warn('Failed to create notification', e);
    }

    if (otherParty?.email) {
      try {
        await strapi.plugins['email'].services.email.send({
          to: otherParty.email,
          subject: 'Session cancelled',
          text: 'A skill exchange session you were involved in has been cancelled.',
        });
      } catch (e) { strapi.log.warn('Failed to send cancellation email', e); }
    }

    return ctx.send({ message: 'Cancelled' });
  },

  async complete(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const { id } = ctx.params;
    const session = await strapi.db.query('api::session.session').findOne({
      where: { id: Number(id) },
      populate: ['requester', 'provider'],
    });

    if (!session) return ctx.notFound('Session not found');

    if (!VALID_TRANSITIONS[session.session_status]?.includes('completed')) {
      return ctx.badRequest(`Cannot transition from '${session.session_status}' to 'completed'`);
    }

    const userId = ctx.state.user.id;
    const isRequester = session.requester?.id === userId;
    const isProvider = session.provider?.id === userId;

    if (!isRequester && !isProvider) {
      return ctx.forbidden('Only the requester or provider can mark a session as completed');
    }

    await strapi.db.query('api::session.session').update({
      where: { id: Number(id) },
      data: { session_status: 'completed' },
    });

    if (!session.requester || !session.provider) {
      strapi.log.warn(`Session ${id} has null requester or provider`);
      return ctx.send({ message: 'Completed' });
    }

    const dateStr = new Date(session.proposed_date).toLocaleString();


    try {
      await createNotification(
        strapi,
        session.requester.id,
        'review_prompt',
        `Your session on ${dateStr} is completed. Please leave a review!`
      );
    } catch (e) {
      strapi.log.warn('Failed to create notification', e);
    }
    try {
      await createNotification(
        strapi,
        session.provider.id,
        'review_prompt',
        `Your session on ${dateStr} is completed. Please leave a review!`
      );
    } catch (e) {
      strapi.log.warn('Failed to create notification', e);
    }

    if (session.requester?.email) {
      try {
        await strapi.plugins['email'].services.email.send({
          to: session.requester.email,
          subject: 'Session completed — please leave a review',
          text: 'Your skill exchange session has been marked as completed. Please log in to leave a review.',
        });
      } catch (e) { strapi.log.warn('Failed to send completion email to requester', e); }
    }
    if (session.provider?.email) {
      try {
        await strapi.plugins['email'].services.email.send({
          to: session.provider.email,
          subject: 'Session completed — please leave a review',
          text: 'Your skill exchange session has been marked as completed. Please log in to leave a review.',
        });
      } catch (e) { strapi.log.warn('Failed to send completion email to provider', e); }
    }

    return ctx.send({ message: 'Completed' });
  },

  async pending(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const userId = ctx.state.user.id;

    const sessions = await strapi.db.query('api::session.session').findMany({
      where: {
        session_status: 'proposed',
        $or: [{ requester: { id: userId } }, { provider: { id: userId } }],
      },
      populate: ['requester', 'provider', 'skill_offer'],
      orderBy: { proposed_date: 'asc' },
    });

    return ctx.send({ data: sessions });
  },

  async upcoming(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const userId = ctx.state.user.id;
    const now = new Date();

    const sessions = await strapi.db.query('api::session.session').findMany({
      where: {
        session_status: 'confirmed',
        proposed_date: { $gt: now },
        $or: [{ requester: { id: userId } }, { provider: { id: userId } }],
      },
      populate: ['requester', 'provider', 'skill_offer'],
      orderBy: { proposed_date: 'asc' },
    });

    return ctx.send({ data: sessions });
  },

  async past(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const userId = ctx.state.user.id;

    const sessions = await strapi.db.query('api::session.session').findMany({
      where: {
        session_status: { $in: ['completed', 'reviewed', 'cancelled'] },
        $or: [{ requester: { id: userId } }, { provider: { id: userId } }],
      },
      populate: ['requester', 'provider', 'skill_offer'],
      orderBy: { proposed_date: 'desc' },
    });

    return ctx.send({ data: sessions });
  },
}));
