import React from 'react';
import { FileBarChart2 } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function ReportsPage() {
  return (
    <ModulePlaceholder
      icon={FileBarChart2}
      section="Análisis"
      title="Reportes"
      description="Estadísticas de disponibilidad, métricas SLA, tendencias de latencia y exportación en PDF/CSV."
    />
  );
}
