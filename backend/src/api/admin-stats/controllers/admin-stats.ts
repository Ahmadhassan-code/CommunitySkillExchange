export default {
  async stats(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    try {
      const userWithRole = await strapi.db.query('plugin::users-permissions.user').findOne({
        where: { id: ctx.state.user.id },
        populate: ['role'],
      });
      if (userWithRole?.role?.type !== 'admin') return ctx.forbidden('Admin only');

      const [
        usersTotal,
        skillOffersTotal,
        skillOffersPending,
        skillOffersApproved,
        skillOffersRejected,
        skillRequestsTotal,
        sessionsTotal,
        sessionsProposed,
        sessionsConfirmed,
        sessionsCompleted,
        sessionsCancelled,
        reviewsTotal,
        categoriesTotal,
      ] = await Promise.all([
        strapi.db.query('plugin::users-permissions.user').count({}),
        strapi.db.query('api::skill-offer.skill-offer').count({}),
        strapi.db.query('api::skill-offer.skill-offer').count({ where: { status: 'pending' } }),
        strapi.db.query('api::skill-offer.skill-offer').count({ where: { status: 'approved' } }),
        strapi.db.query('api::skill-offer.skill-offer').count({ where: { status: 'rejected' } }),
        strapi.db.query('api::skill-request.skill-request').count({}),
        strapi.db.query('api::session.session').count({}),
        strapi.db.query('api::session.session').count({ where: { session_status: 'proposed' } }),
        strapi.db.query('api::session.session').count({ where: { session_status: 'confirmed' } }),
        strapi.db.query('api::session.session').count({ where: { session_status: 'completed' } }),
        strapi.db.query('api::session.session').count({ where: { session_status: 'cancelled' } }),
        strapi.db.query('api::review.review').count({}),
        strapi.db.query('api::category.category').count({}),
      ]);

      return ctx.send({
        data: {
          users: { total: usersTotal },
          skillOffers: {
            total: skillOffersTotal,
            pending: skillOffersPending,
            approved: skillOffersApproved,
            rejected: skillOffersRejected,
          },
          skillRequests: { total: skillRequestsTotal },
          sessions: {
            total: sessionsTotal,
            proposed: sessionsProposed,
            confirmed: sessionsConfirmed,
            completed: sessionsCompleted,
            cancelled: sessionsCancelled,
          },
          reviews: { total: reviewsTotal },
          categories: { total: categoriesTotal },
        },
      });
    } catch (err) {
      strapi.log.error('admin-stats error', err);
      return ctx.internalServerError('Failed to fetch admin stats');
    }
  },
};
