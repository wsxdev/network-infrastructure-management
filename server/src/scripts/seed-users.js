import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { connectDatabase } from '../config/database.js';
import User from '../models/user.model.js';
import { BCRYPT_ROUNDS } from '../services/auth.service.js';

const SEED_USERS = [
  {
    name: 'Administrador NetMonitor',
    email: 'admin@netmonitor.local',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin1234!',
    role: 'ADMINISTRATOR'
  },
  {
    name: 'Operador NetMonitor',
    email: 'operador@netmonitor.local',
    password: process.env.SEED_OPERATOR_PASSWORD || 'Operador1234!',
    role: 'OPERATOR'
  }
];

async function runSeed() {
  await connectDatabase();
  await User.syncIndexes();

  for (const item of SEED_USERS) {
    const passwordHash = await bcrypt.hash(item.password, BCRYPT_ROUNDS);
    await User.findOneAndUpdate(
      { email: item.email },
      {
        $set: {
          name: item.name,
          email: item.email,
          passwordHash,
          role: item.role,
          active: true,
          mustChangePassword: false,
          tempPasswordExpiresAt: null,
          failedAttempts: 0,
          lockedUntil: null
        }
      },
      { upsert: true, new: true }
    );
    console.log(`Usuario seed listo: ${item.email} (${item.role})`);
  }

  await mongoose.disconnect();
}

runSeed().catch(async (err) => {
  console.error('[ERROR] Fallo en seed de usuarios:', err);
  await mongoose.disconnect();
  process.exit(1);
});
