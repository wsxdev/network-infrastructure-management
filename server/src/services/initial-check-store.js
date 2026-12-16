import { Device } from "../models/device.model.js";
import { Check } from "../models/check.model.js";

// MongoDB local puede funcionar sin réplica. Guardamos el resultado junto al
// estado y lo trasladamos al historial incluso si el primer intento se corta.
async function flushInitialCheck(id, log) {
  // Cada equipo tiene un único chequeo inicial. Los periódicos usan su propio id.
  await Check.updateOne({ _id: id }, { $setOnInsert: log }, { upsert: true });
  await Device.updateOne(
    { _id: id, "pendingInitialCheck.createdAt": log.createdAt },
    { $unset: { pendingInitialCheck: 1 } },
  );
}

export async function findInitialDevice(id) {
  const device = await Device.findById(id).select("+pendingInitialCheck").lean();
  if (device?.pendingInitialCheck) {
    await flushInitialCheck(id, device.pendingInitialCheck);
    return null;
  }
  return device?.lastChecked ? null : device;
}

export async function saveInitialResult({ device, log, deviceUpdate }) {
  const { lastCheckedAt, lastSuccessAt, ...health } = deviceUpdate;
  const result = await Device.updateOne(
    {
      _id: device._id,
      ipAddress: device.ipAddress,
      status: device.status,
      lastChecked: null,
      isDeleted: { $ne: true },
      isManaged: { $ne: false },
      isMonitorable: { $ne: false },
      monitoringCapability: { $ne: "none" },
      type: device.type,
    },
    {
      $set: {
        ...health,
        lastChecked: lastCheckedAt,
        ...(lastSuccessAt && { lastSeen: lastSuccessAt }),
        consecutiveSuccesses: log.isSuccess ? (device.consecutiveSuccesses ?? 0) + 1 : 0,
        responseTimeMs: log.responseTimeMs,
        pendingInitialCheck: log,
      },
    },
  );
  if (!result.modifiedCount) return false;
  await flushInitialCheck(device._id, log);
  return true;
}
