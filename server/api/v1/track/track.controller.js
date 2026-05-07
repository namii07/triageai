const complaintRepo = require('../../../repositories/complaintRepository');
const { getSLAStatus } = require('../../../services/slaService');
const ApiError = require('../../../utils/ApiError');
const cache    = require('../../../services/cacheService');

// Fields safe to expose publicly — never expose userId, adminNotes, attachments URLs
const PUBLIC_FIELDS = [
  'id', 'title', 'department', 'category', 'priority',
  'status', 'sentiment', 'slaDeadline', 'slaBreached',
  'escalationLevel', 'timeline', 'createdAt', 'updatedAt'
];

const trackComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Basic UUID format check before hitting DB
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return next(ApiError.notFound('Complaint not found'));
    }

    const cacheKey = `track:${id}`;

    const data = await cache.wrap(cacheKey, 120, async () => {
      const complaint = await complaintRepo.findById(id);
      if (!complaint) return null;

      const c = complaint.toJSON();

      // Build safe public object
      const safe = {};
      PUBLIC_FIELDS.forEach((f) => { safe[f] = c[f]; });

      // Sanitize timeline — remove any internal admin notes accidentally stored
      safe.timeline = (c.timeline || []).filter(
        (t) => !t.action?.toLowerCase().includes('internal')
      );

      safe.slaStatus = getSLAStatus(c.slaDeadline);
      return safe;
    });

    if (!data) return next(ApiError.notFound('Complaint not found'));

    res.json({ success: true, data: { complaint: data } });
  } catch (err) { next(err); }
};

module.exports = { trackComplaint };
