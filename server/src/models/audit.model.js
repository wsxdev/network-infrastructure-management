import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  operation: {
    type: String,
    required: true,
    trim: true
  },
  targetCollection: {
    type: String,
    required: true,
    trim: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    default: null
  },
  userAgent: {
    type: String,
    default: null
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  }
});

auditLogSchema.index({ timestamp: -1, operation: 1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema, 'audit_logs');
export default AuditLog;
