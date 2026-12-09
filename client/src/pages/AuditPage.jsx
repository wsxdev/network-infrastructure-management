import React from 'react';
import { FileText } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function AuditPage() {
  return (
    <ModulePlaceholder
      icon={FileText}
      section="Seguridad"
      title="Auditoría"
      description="Registro histórico de eventos del sistema y trazabilidad de acciones administrativas."
    />
  );
}
