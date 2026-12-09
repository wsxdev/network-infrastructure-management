import React from 'react';
import { Sliders } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function SettingsPage() {
  return (
    <ModulePlaceholder
      icon={Sliders}
      section="Administración"
      title="Configuración"
      description="Parámetros globales de monitoreo, intervalos de sondeo, umbrales y segmentos de red autorizados."
    />
  );
}
