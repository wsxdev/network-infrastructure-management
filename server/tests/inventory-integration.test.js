import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../src/app.js";
import { env } from "../src/config/environment.js";
import { USER_ROLES } from "../src/config/constants.js";
import { Device } from "../src/models/device.model.js";
import { Check } from "../src/models/check.model.js";
import { createDeviceEvents } from "../src/services/device-events.service.js";
import { createDeviceWithDuplicateCheck } from "../src/services/device-duplicate.service.js";
import { findInitialDevice, saveInitialResult } from "../src/services/initial-check-store.js";
import { createInitialDeviceCheckProcessor } from "../src/workers/initial-device-check.worker.js";
import { createInventoryMonitor } from "../src/workers/inventory-monitor.js";

const database = `inventory_test_${randomUUID()}`;
let server;
const admin = "ADMINISTRATOR";
const operator = "OPERATOR";

before(async () => {
  await mongoose.connect(`mongodb://127.0.0.1:27017/${database}`, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([Device.init(), Check.init()]);
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  try {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name === database) {
      await mongoose.connection.dropDatabase();
    }
  } finally {
    await mongoose.disconnect();
  }
});

async function request(path, role, payload) {
  const headers = { "Content-Type": "application/json" };
  if (role) {
    const token = jwt.sign({ sub: "inventory-test", role }, env.JWT_SECRET, { expiresIn: "1m" });
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/devices${path}`, {
    method: payload ? "POST" : "GET", headers, body: JSON.stringify(payload),
  });
  return { status: response.status, body: await response.json() };
}

test("el alta exige permisos y los duplicados concurrentes generan una sola tarea", async (t) => {
  const jobs = [];
  const queue = { add(name, data, opts) { jobs.push({ name, data, ...opts }); } };
  const events = createDeviceEvents({ queue, reportError: assert.fail });
  app.set("deviceEvents", events);
  const payload = { name: "Servidor", type: "server", ipAddress: "2001:0DB8:0::1" };
  assert.equal((await request("", null, payload)).status, 401);
  assert.equal((await request("", operator, payload)).status, 403);
  assert.equal((await request("", USER_ROLES.OPERATOR, payload)).status, 403);
  assert.equal((await request("/check-duplicate?ip=2001:db8::1", operator)).status, 403);
  assert.equal((await request("", admin, { ...payload, isDeleted: true })).status, 400);
  t.mock.method(console, "error", () => {});
  const results = await Promise.all([
    request("", admin, payload),
    request("", admin, { ...payload, ipAddress: "2001:db8::1" }),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  const id = results.find((r) => r.status === 201).body.data._id;
  assert.equal(results.find((r) => r.status === 409).body.data.ipConflict._id, id);
  assert.equal((await request("/check-duplicate?ip=2001:db8::1", USER_ROLES.ADMINISTRATOR)).body.data.ipConflict._id, id);
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].jobId, `initial-device-check-${id}`);
  let probes = 0;
  const processJob = createInitialDeviceCheckProcessor({
    events, findDevice: findInitialDevice, saveResult: saveInitialResult,
    probeDevice: async () => {
      probes++;
      return { checkedAt: new Date(), probeType: "icmp", isSuccess: true, responseTimeMs: 4 };
    },
  });
  await processJob(jobs[0]);
  await processJob(jobs[0]);
  assert.equal(probes, 1);
  const saved = await Device.findById(id);
  assert.equal(saved.status, "up");
  assert.equal(saved.lastChecked.getTime(), saved.lastSeen.getTime());
  const history = await request(`/${id}/health-checks`, operator);
  assert.equal(history.body.pagination.total, 1);
  assert.equal(history.body.data[0].responseTimeMs, 4);
  assert.equal((await request(`/${id}/health-checks`)).status, 401);
});

test("los equipos pasivos quedan fuera de la cola y conservan la protección de MAC", async () => {
  const queue = { add: assert.fail };
  const events = createDeviceEvents({ queue, reportError: assert.fail });
  app.set("deviceEvents", events);
  for (const payload of [
    { name: "Pasivo", type: "switch_unmanaged", ipAddress: "192.0.2.7", macAddress: "aa-bb-cc-dd-ee-ff" },
    { name: "Sin IP", type: "router", ipAddress: " " },
    { name: "Sin IP 2", type: "switch" },
  ]) {
    const { body, status } = await request("", admin, payload);
    assert.equal(status, 201);
    assert.equal(body.data.status, "unmonitored");
    assert.equal(body.data.isMonitorable, false);
  }
  await assert.rejects(createDeviceWithDuplicateCheck({ name: "Repetido", macAddress: "AA:BB:CC:DD:EE:FF" }),
    { statusCode: 409, code: "DUPLICATE_MAC" });
});

test("un cambio de IP durante el sondeo impide guardar un resultado obsoleto", async () => {
  const device = await Device.create({ name: "Prueba", ipAddress: "192.0.2.18" });
  const processor = createInitialDeviceCheckProcessor({
    findDevice: findInitialDevice, saveResult: saveInitialResult, events: { emit: assert.fail },
    probeDevice: async () => {
      await Device.updateOne({ _id: device._id }, { $set: { ipAddress: "192.0.2.19" } });
      return { checkedAt: new Date(), probeType: "icmp", isSuccess: true };
    },
  });
  await processor({ data: { deviceId: device.id } });
  assert.equal((await Device.findById(device.id)).lastChecked, null);
  assert.equal(await Check.countDocuments({ deviceId: device.id }), 0);
});

test("el monitor local guarda el historial y emite el cambio de estado", { timeout: 5000 }, async () => {
  const { events } = createInventoryMonitor({
    probe: async () => ({ checkedAt: new Date(), isSuccess: true, probeType: "icmp" }),
    reportError: assert.fail,
  });
  const changed = once(events, "device:status_changed");
  const device = await createDeviceWithDuplicateCheck({ name: "Local", ipAddress: "192.0.2.21" }, { events });
  const [event] = await changed;
  assert.equal(String(event.deviceId), device.id);
  assert.equal(await Check.countDocuments({ deviceId: device.id }), 1);
});
