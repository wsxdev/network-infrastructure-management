import React from 'react';
import { Radar } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function DiscoveryPage() {
  return (
    <ModulePlaceholder
      icon={Radar}
      section="Monitoreo"
      title="Descubrimiento de Red"
      description="Detección y conciliación automática de dispositivos conectados en los segmentos de red autorizados."
    />
  );
}
