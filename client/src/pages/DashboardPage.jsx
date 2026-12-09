import React from 'react';
import { LayoutDashboard } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function DashboardPage() {
  return (
    <ModulePlaceholder
      icon={LayoutDashboard}
      section="Monitoreo"
      title="Dashboard"
      description="Panel general de monitoreo, indicadores clave de disponibilidad y estado en tiempo real de la red."
    />
  );
}
