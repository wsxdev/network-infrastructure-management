import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import { env } from '../src/config/environment.js';
import { loginRateLimiter } from '../src/routes/auth.routes.js';
import { BCRYPT_ROUNDS } from '../src/services/auth.service.js';

function createInMemoryStores(initialUsers = []) {
  let users = initialUsers.map((u) => ({ ...u }));
  const sessions = [];

  const UserModel = {
    findOne({ email }) {
      const found = users.find((u) => u.email === email) || null;
      return {
        select() {
          return Promise.resolve(found ? { ...found } : null);
        }
      };
    },
    async findOneAndUpdate({ _id }, update) {
      const idx = users.findIndex((u) => u._id === _id);
      if (idx === -1) return null;
      if (update.$inc) {
        for (const [k, v] of Object.entries(update.$inc)) {
          users[idx][k] = (users[idx][k] || 0) + v;
        }
      }
      if (update.$set) {
        Object.assign(users[idx], update.$set);
      }
      return { ...users[idx] };
    },
    async updateOne({ _id }, update) {
      const idx = users.findIndex((u) => u._id === _id);
      if (idx === -1) return { modifiedCount: 0 };
      if (update.$set) {
        Object.assign(users[idx], update.$set);
      }
      return { modifiedCount: 1 };
    }
  };

  const SessionModel = {
    async create(doc) {
      const created = { _id: `sess_${sessions.length + 1}`, ...doc };
      sessions.push(created);
      return created;
    }
  };

  return {
    UserModel,
    SessionModel,
    getUsers: () => users,
    getSessions: () => sessions
  };
}

describe('RF-01.01 - Autenticación POST /api/auth/login', () => {
  let server;
  let baseUrl;
  let stores;
  let passwordHash;

  before(async () => {
    passwordHash = await bcrypt.hash('ClaveSegura2026!', BCRYPT_ROUNDS);
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    loginRateLimiter.reset();
    stores = createInMemoryStores([
      {
        _id: 'user_admin_1',
        name: 'Admin Principal',
        email: 'admin@netmonitor.local',
        passwordHash,
        role: 'ADMINISTRATOR',
        active: true,
        mustChangePassword: false,
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: null
      },
      {
        _id: 'user_op_1',
        name: 'Operador Red',
        email: 'operador@netmonitor.local',
        passwordHash,
        role: 'OPERATOR',
        active: true,
        mustChangePassword: false,
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: null
      },
      {
        _id: 'user_inactive_1',
        name: 'Usuario Inactivo',
        email: 'inactivo@netmonitor.local',
        passwordHash,
        role: 'OPERATOR',
        active: false,
        mustChangePassword: false,
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: null
      },
      {
        _id: 'user_temp_1',
        name: 'Usuario Temporal',
        email: 'temporal@netmonitor.local',
        passwordHash,
        role: 'OPERATOR',
        active: true,
        mustChangePassword: true,
        failedAttempts: 0,
        lockedUntil: null,
        lastLogin: null
      }
    ]);
    app.locals.authDeps = {
      UserModel: stores.UserModel,
      SessionModel: stores.SessionModel
    };
  });

  async function postLogin(body) {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const json = await res.json();
    return { status: res.status, headers: res.headers, json };
  }

  it('PT-01.01.01: Login admin válido retorna 200, JWT y cookie HttpOnly', async () => {
    const { status, headers, json } = await postLogin({
      email: '  ADMIN@NetMonitor.Local ',
      password: 'ClaveSegura2026!'
    });
    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.ok(json.data.accessToken);
    const decoded = jwt.verify(json.data.accessToken, env.JWT_SECRET);
    assert.equal(decoded.sub, 'user_admin_1');
    assert.equal(decoded.role, 'ADMINISTRATOR');
    assert.equal(json.data.user.mustChangePassword, false);

    const setCookie = headers.get('set-cookie') || '';
    assert.match(setCookie, /refreshToken=/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    assert.match(setCookie, /Path=\/api\/auth\/refresh/);
    assert.equal(stores.getSessions().length, 1);
  });

  it('PT-01.01.02: Login operator válido retorna 200 y rol OPERATOR', async () => {
    const { status, json } = await postLogin({
      email: 'operador@netmonitor.local',
      password: 'ClaveSegura2026!'
    });
    assert.equal(status, 200);
    assert.equal(json.data.user.role, 'OPERATOR');
  });

  it('PT-01.01.03: Contraseña incorrecta retorna 401 genérico e incrementa failedAttempts', async () => {
    const { status, json } = await postLogin({
      email: 'admin@netmonitor.local',
      password: 'Incorrecta!'
    });
    assert.equal(status, 401);
    assert.equal(json.success, false);
    assert.equal(json.message, 'El correo o la contraseña son incorrectos.');
    assert.equal(stores.getUsers()[0].failedAttempts, 1);
  });

  it('PT-01.01.04: Email inexistente retorna 401 genérico idéntico', async () => {
    const { status, json } = await postLogin({
      email: 'noexiste@netmonitor.local',
      password: 'ClaveSegura2026!'
    });
    assert.equal(status, 401);
    assert.equal(json.success, false);
    assert.equal(json.message, 'El correo o la contraseña son incorrectos.');
  });

  it('PT-01.01.05: Cuenta active=false retorna 401 genérico sin crear sesión', async () => {
    const { status, json } = await postLogin({
      email: 'inactivo@netmonitor.local',
      password: 'ClaveSegura2026!'
    });
    assert.equal(status, 401);
    assert.equal(json.message, 'El correo o la contraseña son incorrectos.');
    assert.equal(stores.getSessions().length, 0);
  });

  it('PT-01.01.06: 3 intentos fallidos activan bloqueo 3 min y el 4to intento retorna 403 ACCOUNT_LOCKED', async () => {
    for (let i = 0; i < 3; i++) {
      const res = await postLogin({
        email: 'admin@netmonitor.local',
        password: 'Incorrecta!'
      });
      assert.equal(res.status, 401);
    }

    const fourth = await postLogin({
      email: 'admin@netmonitor.local',
      password: 'ClaveSegura2026!'
    });
    assert.equal(fourth.status, 403);
    assert.equal(fourth.json.code, 'ACCOUNT_LOCKED');
    assert.ok(fourth.json.remainingMinutes >= 1);
  });

  it('PT-01.01.07: Bloqueo expirado permite login exitoso con clave correcta', async () => {
    stores.getUsers()[0].failedAttempts = 3;
    stores.getUsers()[0].lockedUntil = new Date(Date.now() - 1000);

    const { status, json } = await postLogin({
      email: 'admin@netmonitor.local',
      password: 'ClaveSegura2026!'
    });
    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(stores.getUsers()[0].failedAttempts, 0);
    assert.equal(stores.getUsers()[0].lockedUntil, null);
  });

  it('PT-01.01.08: Usuario mustChangePassword=true retorna bandera en 200', async () => {
    const { status, json } = await postLogin({
      email: 'temporal@netmonitor.local',
      password: 'ClaveSegura2026!'
    });
    assert.equal(status, 200);
    assert.equal(json.data.user.mustChangePassword, true);
  });

  it('PT-01.01.09: Payload inválido o vacío retorna 400 VALIDATION', async () => {
    const { status, json } = await postLogin({ email: 'invalido', password: '' });
    assert.equal(status, 400);
    assert.equal(json.success, false);
    assert.ok(Array.isArray(json.errors) && json.errors.length >= 1);
  });

  it('PT-01.01.10: Petición 11 en menos de 1 minuto retorna 429 con cabecera Retry-After', async () => {
    for (let i = 0; i < 10; i++) {
      const res = await postLogin({ email: 'noexiste@netmonitor.local', password: 'x' });
      assert.equal(res.status, 401);
    }
    const eleventh = await postLogin({ email: 'noexiste@netmonitor.local', password: 'x' });
    assert.equal(eleventh.status, 429);
    assert.equal(eleventh.json.code, 'RATE_LIMIT_EXCEEDED');
    assert.ok(Number(eleventh.headers.get('retry-after')) >= 1);
  });
});
