const cron = require('node-cron');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { checkSLABreach } = require('../services/slaService');
const { sendEscalationEmail } = require('../services/emailService');

const autoEscalationJob = (io) => {
  cron.schedule('*/30 * * * *', async () => {
    try {
      console.log('Running auto-escalation check...');

      const complaints = await Complaint.find({
        status: { $in: ['Pending', 'In Progress'] },
        slaBreached: false
      });

      for (const complaint of complaints) {
        if (checkSLABreach(complaint.slaDeadline)) {
          complaint.slaBreached = true;
          complaint.escalationLevel += 1;

          if (complaint.escalationLevel === 1) {
            complaint.status = 'Escalated';
          }

          complaint.timeline.push({
            action: `Auto-escalated to Level ${complaint.escalationLevel} due to SLA breach`,
            by: 'System',
            timestamp: new Date()
          });

          await complaint.save();

          const superAdmins = await User.find({ role: 'super_admin' });
          for (const admin of superAdmins) {
            await sendEscalationEmail(
              admin.email,
              admin.name,
              complaint._id,
              complaint.title,
              complaint.escalationLevel
            );
          }

          if (io) {
            io.emit('complaint:escalated', {
              complaintId: complaint._id,
              level: complaint.escalationLevel,
              title: complaint.title
            });
          }

          console.log(`Escalated complaint ${complaint._id} to level ${complaint.escalationLevel}`);
        }
      }
    } catch (error) {
      console.error('Auto-escalation error:', error.message);
    }
  });
};

module.exports = autoEscalationJob;
