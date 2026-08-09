const ActivityLog = require('../models/ActivityLog');

function writeActivity(actor, action, entityType, entityId, details = '') {
  return ActivityLog.create({ actor, action, entityType, entityId, details });
}

module.exports = { writeActivity };
