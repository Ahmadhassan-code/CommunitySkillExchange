export default {
  sessionReminder: {
    task: async ({ strapi }: { strapi: any }) => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const from = new Date(tomorrow); from.setHours(0, 0, 0, 0);
      const to = new Date(tomorrow); to.setHours(23, 59, 59, 999);

      const sessions = await strapi.db.query('api::session.session').findMany({
        where: { session_status: 'confirmed', proposed_date: { $gte: from, $lte: to } },
        populate: ['requester', 'provider'],
      });

      for (const session of sessions) {
        const dateStr = new Date(session.proposed_date).toLocaleString();
        for (const party of [session.requester, session.provider].filter(Boolean)) {
          try {
            await strapi.plugins['email'].services.email.send({
              to: party.email,
              subject: 'Session reminder — tomorrow',
              text: `Reminder: you have a skill exchange session scheduled for ${dateStr}.`,
            });
          } catch (e) {
            strapi.log.warn('Failed to send reminder email', e);
          }
          try {
            await strapi.db.query('api::notification.notification').create({
              data: {
                user: party.id,
                type: 'session_reminder',
                message: `Reminder: your session is scheduled for ${dateStr}.`,
                is_read: false,
              },
            });
          } catch (e) {
            strapi.log.warn('Failed to create reminder notification', e);
          }
        }
      }
    },
    options: { rule: '0 8 * * *' },
  },
};
