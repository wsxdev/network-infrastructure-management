import React from 'react';
import { Share2 } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function TopologyPage() {
  return (
    <ModulePlaceholder
      icon={Share2}
      section="Monitoreo"
      title="Topología"
      description="Visualización interactiva de enlaces y relaciones jerárquicas entre los nodos de la infraestructura."
    />
  );
}
