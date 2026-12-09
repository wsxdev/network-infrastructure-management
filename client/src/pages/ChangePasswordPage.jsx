import React from 'react';
import { KeyRound } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function ChangePasswordPage() {
  return (
    <div className="min-h-screen bg-mineral-green-50 flex items-center justify-center p-4">
      <ModulePlaceholder
        icon={KeyRound}
        section="Seguridad de Cuenta"
        title="Cambio obligatorio de contraseña"
        description="Debes actualizar tu contraseña temporal antes de acceder a las herramientas de monitoreo de NetMonitor."
      />
    </div>
  );
}
