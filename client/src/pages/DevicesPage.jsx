import React from 'react';
import { Monitor } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function DevicesPage() {
  return (
    <ModulePlaceholder
      icon={Monitor}
      section="Monitoreo"
      title="Dispositivos"
      description="Inventario de equipos de red, registro manual, edición, filtros y ficha técnica de cada dispositivo."
    />
  );
}
