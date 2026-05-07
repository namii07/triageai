const cron           = require('node-cron');
const complaintRepo  = require('../repositories/complaintRepository');
const userRepo       = require('../repositories/userRepository');
const { checkSLABreach }      = require('../services/slaService');
const { sendEscalationEmail } = require('../services/emailService');
const notifService            = require('../services/notificationService');
const auditService            = require('../services/auditService');
const cache                   = require('../services/cacheService');
const logger                  = require('../utils/logger');

const autoEscalationJob = (io) => {
  cron.schedule('*/30 * * * *', async () => {
    logger.info('Auto-escalation check started');

    try {
      const complaints = await complaintRepo.findUnresolvedBeforeDeadline();
      let escalatedCount = 0;

      for (const complaint of complaints) {
        if (!checkSLABreach(complaint.slaDeadline)) continue;

        const newLevel    = complaint.escalationLevel + 1;
        const newTimeline = [
          ...complaint.timeline,
          {
            action:    `Auto-escalated to Level ${newLevel} due to SLA breach`,
            by:        'System',
            timestamp: new Date()
          }
        ];

        await complaintRepo.update(complaint.id, {
          slaBreached:     true,
          escalationLevel: newLevel,
          status:          newLevel === 1 ? 'Escalated' : complaint.status,
          timeline:        newTimeline
        });

        // Notify all super admins via email + in-app
        const superAdmins = await userRepo.findAll({ role: 'super_admin' });
        for (const admin of superAdmins) {
          sendEscalationEmail(admin.email, admin.name, complaint.id, complaint.title, newLevel)
            .catch((e) => logger.warn(`Escalation email failed: ${e.message}`));

          notifService.notify({
            userId:  admin.id,
            title:   `Complaint Escalated — Level ${newLevel}`,
            message: `"${complaint.title}" has been auto-escalated due to SLA breach.`,
            type:    'escalation',
            meta:    { complaintId: complaint.id, level: newLevel },
            io
          });
        }

        io?.emit('complaint:escalated', {
          complaintId: complaint.id,
          level:       newLevel,
          title:       complaint.title
        });

        escalatedCount++;
        logger.info(`Escalated complaint ${complaint.id} to level ${newLevel}`);

        // Audit log the escalation
        auditService.log({
          userId:   null,
          action:   auditService.ACTIONS.ESCALATION,
          entity:   'complaint',
          entityId: complaint.id,
          newValue: { escalationLevel: newLevel, status: 'Escalated' },
          meta:     { trigger: 'sla_breach', level: newLevel }
        });
      }

      // Invalidate stats cache after escalations
      if (escalatedCount > 0) {
        await cache.invalidatePattern('stats:*');
        await cache.invalidatePattern('complaints:all:*');
      }

      logger.info(`Auto-escalation complete — ${escalatedCount} complaint(s) escalated`);
    } catch (err) {
      logger.error(`Auto-escalation job failed: ${err.message}`, { stack: err.stack });
    }
  });
};

module.exports = autoEscalationJob;
