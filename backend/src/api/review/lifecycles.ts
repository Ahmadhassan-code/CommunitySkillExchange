export default {
  async afterCreate(event: any) {
    const { params } = event;
    const strapi = (global as any).strapi;
    const reviewedUserId = params.data.reviewed_user;
    const sessionId = params.data.session;


    try {
      const reviews = await strapi.db.query('api::review.review').findMany({
        where: { reviewed_user: { id: reviewedUserId } },
      });
      if (reviews.length > 0) {
        const avg = reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length;
        const score = Math.round(avg * 10) / 10;
        await strapi.db.query('plugin::users-permissions.user').update({
          where: { id: reviewedUserId },
          data: { reputation_score: score },
        });
      }
    } catch (e) {
      strapi.log.warn('Failed to update reputation score', e);
    }


    try {
      const sessionReviews = await strapi.db.query('api::review.review').findMany({
        where: { session: { id: sessionId } },
      });
      if (sessionReviews.length >= 2) {
        await strapi.db.query('api::session.session').update({
          where: { id: sessionId },
          data: { session_status: 'reviewed' },
        });
      }
    } catch (e) {
      strapi.log.warn('Failed to transition session to reviewed', e);
    }
  },
};
