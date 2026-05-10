import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::announcement.announcement', ({ strapi }) => ({
  async find(ctx: any) {
    try {
      const entity = await strapi.documents('api::announcement.announcement').findFirst();
      if (!entity) return ctx.send({ data: null, meta: {} });
      const sanitized = await this.sanitizeOutput(entity, ctx);
      return this.transformResponse(sanitized);
    } catch {
      return ctx.send({ data: null, meta: {} });
    }
  },
}));
