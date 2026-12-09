import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function IncidentsPage() {
  return (
    <ModulePlaceholder
      icon={AlertTriangle}
      section="Monitoreo"
      title="Incidentes"
      description="Gestión operativa de incidencias, asignación de responsables, bitácora y resolución."
    />
  );
}
