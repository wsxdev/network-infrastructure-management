import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  refreshTokenHash: {
    type: String,
    required: true,
    index: true
  },
  ipAddress: {
    type: String,
    default: null
  },
  userAgent: {
    type: String,
    default: null
  },
  expiresAt: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Depuración TTL nativa de MongoDB 24 horas (86400 s) después de expirar la sesión
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 });

export const Session = mongoose.model('Session', sessionSchema);
export default Session;
