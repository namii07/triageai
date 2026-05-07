const auditService = require('../services/auditService');

/**
 * Usage:
 *   router.patch('/:id/status', auth, auditMiddleware('STATUS_UPDATE', 'complaint'), handler)
 *
 * Fires AFTER the response is sent so it never slows down the request.
 * Captures: userId, action, entity, entityId (from req.params.id),
 *           newValue (req.body), ipAddress, userAgent
 */
const auditMiddleware = (action, entity = null) => {
  return (req, res, next) => {
    // Hook into response finish — non-blocking
    res.on('finish', () => {
      // Only log successful mutations (2xx responses)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        auditService.log({
          userId:    req.user?.id   || null,
          action,
          entity,
          entityId:  req.params?.id || null,
          newValue:  sanitizeBody(req.body),
          ipAddress: getIP(req),
          userAgent: req.headers['user-agent'] || null,
          meta: {
            method:     req.method,
            url:        req.originalUrl,
            statusCode: res.statusCode
          }
        });
      }
    });
    next();
  };
};

// Strip sensitive fields before storing
const sanitizeBody = (body) => {
  if (!body || typeof body !== 'object') return null;
  const { password, token, ...safe } = body;
  return safe;
};

// Handle proxied IPs
const getIP = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  req.ip ||
  null;

module.exports = auditMiddleware;
