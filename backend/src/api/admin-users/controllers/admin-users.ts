async function assertAdmin(ctx: any): Promise<boolean> {
  const u = await strapi.db.query('plugin::users-permissions.user').findOne({
    where: { id: ctx.state.user.id },
    populate: ['role'],
  });
  if (u?.role?.type !== 'admin') {
    ctx.forbidden('Admin only');
    return false;
  }
  return true;
}

export default {
  async list(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    try {
      if (!(await assertAdmin(ctx))) return;

      const users = await strapi.db.query('plugin::users-permissions.user').findMany({
        orderBy: { id: 'asc' },
      });

      const data = users.map((u: any) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        reputation_score: u.reputation_score,
        is_suspended: u.is_suspended,
      }));

      return ctx.send({ data });
    } catch (err) {
      strapi.log.error('admin-users list error', err);
      return ctx.internalServerError('Failed to fetch users');
    }
  },

  async suspend(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    try {
      if (!(await assertAdmin(ctx))) return;

      const id = Number(ctx.params.id);
      if (!id || !Number.isInteger(id)) return ctx.badRequest('Invalid user id');
      if (id === ctx.state.user.id) return ctx.badRequest('Cannot suspend yourself');

      const target = await strapi.db.query('plugin::users-permissions.user').findOne({ where: { id } });
      if (!target) return ctx.notFound('User not found');

      await strapi.db.query('plugin::users-permissions.user').update({
        where: { id },
        data: { is_suspended: true, blocked: true },
      });

      return ctx.send({ message: 'User suspended' });
    } catch (err) {
      strapi.log.error('admin-users suspend error', err);
      return ctx.internalServerError('Failed to suspend user');
    }
  },

  async unsuspend(ctx: any) {
    if (!ctx.state.user) return ctx.unauthorized();

    try {
      if (!(await assertAdmin(ctx))) return;

      const id = Number(ctx.params.id);
      if (!id || !Number.isInteger(id)) return ctx.badRequest('Invalid user id');
      if (id === ctx.state.user.id) return ctx.badRequest('Cannot unsuspend yourself');

      const target = await strapi.db.query('plugin::users-permissions.user').findOne({ where: { id } });
      if (!target) return ctx.notFound('User not found');

      await strapi.db.query('plugin::users-permissions.user').update({
        where: { id },
        data: { is_suspended: false, blocked: false },
      });

      return ctx.send({ message: 'User unsuspended' });
    } catch (err) {
      strapi.log.error('admin-users unsuspend error', err);
      return ctx.internalServerError('Failed to unsuspend user');
    }
  },
};
