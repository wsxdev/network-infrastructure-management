import { isIPv6 } from "node:net";

export function normalizeDeviceIp(value) {
  if (typeof value !== "string") return value;
  const ip = value.trim();
  if (!ip) return null;
  if (!isIPv6(ip) || ip.includes("%")) return ip;
  // URL canoniza grupos de ceros y mayúsculas en direcciones IPv6.
  return new URL(`http://[${ip}]/`).hostname.slice(1, -1);
}

export function normalizeDeviceMac(value) {
  if (typeof value !== "string") return value;
  return value.trim().replaceAll("-", ":").toUpperCase() || null;
}
