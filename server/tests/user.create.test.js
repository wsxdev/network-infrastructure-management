import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import { env } from '../src/config/environment.js';

function createInMemoryUserAuditStores(initialUsers = []) {
  const users = initialUsers.map((u) => ({ ...u }));
  const auditLogs = [];

  const UserModel = {
    find() {
      return {
        sort() {
          return Promise.resolve([...users]);
        }
      };
    },
    async findOne({ email }) {
      const found = users.find((u) => u.email === email) || null;
      return found ? { ...found } : null;
    },
    async create(doc) {
      const created = {
        _id: `user_${users.length + 1}`,
        ...doc,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      users.push(created);
      return { ...created };
    }
  };

  const AuditLogModel = {
    async create(doc) {
      const created = { _id: `audit_${auditLogs.length + 1}`, ...doc };
      auditLogs.push(created);
      return created;
    }
  };

  return {
    UserModel,
    AuditLogModel,
    getUsers: () => users,
    getAuditLogs: () => auditLogs
  };
}

describe('RF-01.02 - Registro de Usuarios POST /api/users', () => {
  let server;
  let baseUrl;
  let stores;
  let adminToken;
  let operatorToken;
  const fixedNow = new Date('2026-12-09T10:00:00.000Z');

  before(async () => {
    adminToken = jwt.sign({ sub: 'admin_1', role: 'ADMINISTRATOR' }, env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m'
    });
    operatorToken = jwt.sign({ sub: 'operator_1', role: 'OPERATOR' }, env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: '15m'
    });

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    delete app.locals.userDeps;
    delete app.locals.nowProvider;
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    stores = createInMemoryUserAuditStores([
      {
        _id: 'existing_1',
        name: 'Usuario Existente',
        email: 'existente@netmonitor.local',
        passwordHash: '$2b$12$dummyhash',
        role: 'OPERATOR',
        active: true,
        mustChangePassword: false,
        createdAt: fixedNow
      }
    ]);
    app.locals.userDeps = {
      UserModel: stores.UserModel,
      AuditLogModel: stores.AuditLogModel
    };
    app.locals.nowProvider = () => new Date(fixedNow.getTime());
  });

  async function postCreateUser(body, token = adminToken) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${baseUrl}/api/users`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
    const json = await res.json();
    return { status: res.status, json };
  }

  it('PT-01.02.01: Admin crea usuario válido -> 201, tempPasswordExpiresAt +30 min y log en audit_logs', async () => {
    const { status, json } = await postCreateUser({
      name: '  Carlos Mendoza  ',
      email: '  Carlos.Mendoza@NetMonitor.Local ',
      role: 'OPERATOR'
    });

    assert.equal(status, 201);
    assert.equal(json.success, true);
    assert.equal(json.data.user.email, 'carlos.mendoza@netmonitor.local');
    assert.equal(json.data.user.active, true);
    assert.equal(json.data.user.mustChangePassword, true);
    assert.equal(json.data.user.tempPasswordExpiresAt, '2026-12-09T10:30:00.000Z');
    assert.equal(json.data.user.passwordHash, undefined);

    const logs = stores.getAuditLogs();
    assert.equal(logs.length, 1);
    assert.equal(logs[0].operation, 'USER_CREATE');
    assert.equal(logs[0].targetCollection, 'users');
    assert.equal(logs[0].userId, 'admin_1');
  });

  it('PT-01.02.02: Admin registra email existente variando mayúsculas -> 409 EMAIL_ALREADY_EXISTS', async () => {
    const { status, json } = await postCreateUser({
      name: 'Otro Usuario',
      email: '  EXISTENTE@NetMonitor.Local ',
      role: 'OPERATOR'
    });

    assert.equal(status, 409);
    assert.equal(json.success, false);
    assert.equal(json.code, 'EMAIL_ALREADY_EXISTS');
    assert.equal(stores.getAuditLogs().length, 0);
  });

  it('PT-01.02.03: Admin registra email con dominio externo (@gmail.com) -> 201 Created', async () => {
    const { status, json } = await postCreateUser({
      name: 'Ana Pérez',
      email: 'ana.perez@gmail.com',
      role: 'ADMINISTRATOR'
    });

    assert.equal(status, 201);
    assert.equal(json.data.user.email, 'ana.perez@gmail.com');
    assert.equal(json.data.user.role, 'ADMINISTRATOR');
  });

  it('PT-01.02.04: Operador intenta invocar POST /api/users -> 403 Forbidden sin alterar BD', async () => {
    const { status, json } = await postCreateUser(
      {
        name: 'Intento Operador',
        email: 'nuevo@gmail.com',
        role: 'OPERATOR'
      },
      operatorToken
    );

    assert.equal(status, 403);
    assert.equal(json.success, false);
    assert.equal(stores.getUsers().length, 1);
    assert.equal(stores.getAuditLogs().length, 0);
  });

  it('PT-01.02.05: Solicitud con email vacío o rol inválido -> 400 Bad Request', async () => {
    const { status, json } = await postCreateUser({
      name: 'A',
      email: '',
      role: 'SUPERADMIN'
    });

    assert.equal(status, 400);
    assert.equal(json.success, false);
    assert.ok(Array.isArray(json.errors) && json.errors.length >= 2);
  });

  it('PT-01.02.06: Almacenamiento seguro con hash bcrypt de 12 rondas sin exponer clave temporal', async () => {
    const { status, json } = await postCreateUser({
      name: 'Luis Torres',
      email: 'luis.torres@outlook.com',
      role: 'OPERATOR'
    });

    assert.equal(status, 201);
    assert.equal(json.data.temporaryPassword, undefined);
    const saved = stores.getUsers().find((u) => u.email === 'luis.torres@outlook.com');
    assert.ok(saved.passwordHash.startsWith('$2b$12$') || saved.passwordHash.startsWith('$2a$12$'));
    assert.equal(bcrypt.getRounds(saved.passwordHash), 12);
  });

  it('Extra: Token ausente retorna 401 Unauthorized', async () => {
    const { status } = await postCreateUser(
      {
        name: 'Sin Token',
        email: 'sintoken@outlook.com',
        role: 'OPERATOR'
      },
      null
    );
    assert.equal(status, 401);
  });
});
