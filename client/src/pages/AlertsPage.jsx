import React from 'react';
import { Bell } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function AlertsPage() {
  return (
    <ModulePlaceholder
      icon={Bell}
      section="Monitoreo"
      title="Alertas"
      description="Supervisión, reconocimiento y seguimiento de alertas técnicas generadas por caídas o anomalías."
    />
  );
}
