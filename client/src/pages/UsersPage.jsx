import React from 'react';
import { Users } from 'lucide-react';
import { ModulePlaceholder } from '../components/common/ModulePlaceholder';

export function UsersPage() {
  return (
    <ModulePlaceholder
      icon={Users}
      section="Administración"
      title="Usuarios y roles"
      description="Administración de cuentas de usuario, asignación de roles y control de acceso del sistema."
    />
  );
}
