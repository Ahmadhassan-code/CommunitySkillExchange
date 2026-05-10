import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::skill-request.skill-request', ({ strapi }) => ({
  async create(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    const user = ctx.state.user;
    const body = ctx.request.body.data ?? {};

    const skillRequest = await strapi.db.query('api::skill-request.skill-request').create({
      data: { ...body, user: user.id },
      populate: ['user'],
    });

    const category = body.category;
    let matches: unknown[] = [];
    try {
      matches = await strapi.db.query('api::skill-offer.skill-offer').findMany({
        where: { category, status: 'approved' },
        populate: ['user'],
        orderBy: { user: { reputation_score: 'desc' } },
        limit: 5,
      });
    } catch (e) {
      strapi.log.warn('Matching query failed for skill-request create', e);
    }

    return ctx.send({ data: skillRequest, matches });
  },
}));
