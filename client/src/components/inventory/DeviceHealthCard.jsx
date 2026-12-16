import React from "react";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";
import { FailureThresholdMeter } from "./FailureThresholdMeter";

export function DeviceHealthCard({
  status = "pending",
  consecutiveFailures = 0,
  lastCheckedAt,
  lastChecked,
  isMonitorable,
  isManaged,
  monitoringStatus,
}) {
  const isPending = status === "pending";
  const checkedAt = lastCheckedAt ?? lastChecked;
  if (status === "unmonitored" || monitoringStatus === "idle" || isMonitorable === false || isManaged === false) {
    return (
      <Card title="Estado de verificación">
        <Badge status="info" label="SIN MONITOREO DIRECTO" />
      </Card>
    );
  }

  return (
    <Card title="Estado de verificación" bodyClassName="space-y-4 p-5">
      <Badge
        status={status}
        label={isPending ? "PENDIENTE DE VERIFICACIÓN" : undefined}
        className={
          isPending ? "!border-amber-400 !bg-amber-50 !text-amber-800" : ""
        }
      />

      <FailureThresholdMeter consecutiveFailures={consecutiveFailures} />

      <p className="text-sm text-slate-600">
        Último chequeo{" "}
        {checkedAt ? (
          <time dateTime={checkedAt}>
            {new Date(checkedAt).toLocaleString("es-EC")}
          </time>
        ) : (
          "Pendiente"
        )}
      </p>
    </Card>
  );
}
