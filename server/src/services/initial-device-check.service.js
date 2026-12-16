import { isIP } from "node:net";
import { Queue } from "bullmq";
import { DEVICE_TYPES, DEVICE_STATUS, MONITORING_CAPABILITIES } from "../config/constants.js";

export const INITIAL_DEVICE_CHECK_QUEUE = "initial-device-checks";

export function createInitialDeviceCheckQueue({
  name = INITIAL_DEVICE_CHECK_QUEUE,
  connection = { host: "127.0.0.1", port: 6379 },
} = {}) {
  return new Queue(name, { connection });
}
export function canCheckDevice(device) {
  const isMonitorable = device?.isMonitorable ?? device?.isManaged;
  const ipAddress = device?.ipAddress?.trim() ?? "";

  return (
    isMonitorable === true &&
    device.isManaged !== false &&
    device.type !== DEVICE_TYPES.SWITCH_UNMANAGED &&
    device.status !== DEVICE_STATUS.UNMONITORED &&
    device.monitoringCapability !== MONITORING_CAPABILITIES.NONE &&
    device?.isDeleted !== true &&
    !ipAddress.includes("%") &&
    isIP(ipAddress) !== 0
  );
}
export async function enqueueInitialDeviceCheck(device, queue) {
  if (!canCheckDevice(device)) {
    return { enqueued: false, monitoringStatus: "idle" };
  }

  if (!device._id) {
    throw new Error(
      "El dispositivo debe estar guardado antes de encolar el sondeo.",
    );
  }

  const deviceId = String(device._id);

  await queue.add(
    "initial-device-check",
    { deviceId },
    {
      jobId: `initial-device-check-${deviceId}`,
      attempts: 3,
      backoff: { type: "exponential", delay: 1000 },
      removeOnComplete: 1000,
      removeOnFail: 1000,
    },
  );

  return { enqueued: true };
}
