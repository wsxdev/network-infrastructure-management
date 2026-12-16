import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Worker } from "bullmq";
import pLimit from "p-limit";
import { env } from "../config/environment.js";
import { GUARDRAILS } from "../config/constants.js";
import { createDeviceEvents } from "../services/device-events.service.js";
import { createInitialDeviceCheckQueue } from "../services/initial-device-check.service.js";
import { findInitialDevice, saveInitialResult } from "../services/initial-check-store.js";
import { createInitialDeviceCheckProcessor } from "./initial-device-check.worker.js";

const execute = promisify(execFile);

// El procesador valida la IP del equipo guardado antes de invocar esta sonda.
async function probeDevice({ ipAddress }) {
  const timeout = Math.min(GUARDRAILS.PING_TIMEOUT_MAX, Math.max(
    GUARDRAILS.PING_TIMEOUT_MIN, env.PING_TIMEOUT_MS || GUARDRAILS.PING_TIMEOUT_DEFAULT,
  ));
  const windows = process.platform === "win32";
  const args = windows ? ["-n", "1", "-w", String(timeout)] : ["-c", "1"];
  const started = Date.now();
  try {
    const { stdout } = await execute("ping", [...args, ipAddress], {
      timeout: timeout + 500, windowsHide: true, shell: false,
    });
    const rtt = stdout.match(/(?:time|tiempo)[=<]\s*([\d.,]+)\s*ms/i);
    if (windows && !rtt && !/TTL=/i.test(stdout)) {
      return { checkedAt: new Date(), probeType: "icmp", isSuccess: false, technicalCause: "Sin respuesta ICMP" };
    }
    const elapsed = rtt ? Number(rtt[1].replace(",", ".")) : Date.now() - started;
    return { checkedAt: new Date(), probeType: "icmp", isSuccess: true, responseTimeMs: elapsed };
  } catch (error) {
    // Un fallo del ejecutable no debe contar como caída del dispositivo.
    if (!error.killed && error.code !== 1) throw error;
    return { checkedAt: new Date(), probeType: "icmp", isSuccess: false, technicalCause: "Sin respuesta ICMP" };
  }
}

export function createInventoryMonitor({
  connection,
  probe = probeDevice,
  reportError = (error) => console.error("[RF-03.05]", error.message),
} = {}) {
  // Sin Redis, el servidor de desarrollo conserva la misma tarea en memoria.
  const limit = pLimit(GUARDRAILS.MAX_CONCURRENT_PINGS_DEFAULT);
  const queue = connection
    ? createInitialDeviceCheckQueue({ connection })
    : { add: (_name, data, { jobId }) => limit(processJob, { id: jobId, data }) };
  const events = createDeviceEvents({ queue, reportError });
  const processJob = createInitialDeviceCheckProcessor({
    findDevice: findInitialDevice,
    probeDevice: probe,
    saveResult: saveInitialResult,
    events,
  });
  if (connection) {
    queue.on("error", reportError);
    const worker = new Worker(queue.name, processJob, { connection });
    worker.on("error", reportError);
    worker.on("failed", (_job, error) => reportError(error));
    return { events, close: async () => { await worker.close(); await queue.close(); } };
  }
  return { events };
}
