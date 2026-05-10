import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::review.review', ({ strapi }) => ({
  async create(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();
    const reviewer = ctx.state.user;
    const { session_id, reviewed_user_id, rating, comment } = ctx.request.body.data;

    const session = await strapi.db.query('api::session.session').findOne({
      where: { id: Number(session_id) },
      populate: ['requester', 'provider'],
    });

    if (!session) return ctx.notFound('Session not found');
    if (session.session_status !== 'completed') return ctx.badRequest('Session must be completed before reviewing');
    if (!session.requester || !session.provider) return ctx.badRequest('Session is missing participants');

    const isParticipant = reviewer.id === session.requester.id || reviewer.id === session.provider.id;
    if (!isParticipant) return ctx.forbidden('Only session participants can leave reviews');

    const reviewedIsParticipant =
      Number(reviewed_user_id) === session.requester.id ||
      Number(reviewed_user_id) === session.provider.id;
    if (!reviewedIsParticipant) return ctx.badRequest('reviewed_user must be a session participant');

    const existing = await strapi.db.query('api::review.review').findOne({
      where: { session: { id: Number(session_id) }, reviewer: { id: reviewer.id } },
    });
    if (existing) return ctx.badRequest('You already reviewed this session');

    const review = await strapi.db.query('api::review.review').create({
      data: {
        session: Number(session_id),
        reviewer: reviewer.id,
        reviewed_user: Number(reviewed_user_id),
        rating: Number(rating),
        comment: comment || null,
      },
      populate: ['session', 'reviewer', 'reviewed_user'],
    });

    return ctx.send({ data: review, meta: {} });
  },
}));
