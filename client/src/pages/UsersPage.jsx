import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Plus, ShieldAlert, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUsers } from '../services/userService';
import { CreateUserModal } from '../components/users/CreateUserModal';

const ROLE_LABELS = {
  ADMINISTRATOR: 'Administrador',
  OPERATOR: 'Operador'
};

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMINISTRATOR';

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const loadUsers = useCallback(async () => {
    if (!isAdmin) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError('');
    try {
      const items = await getUsers();
      setUsers(items);
    } catch (error) {
      setLoadError(
        error.response?.data?.message || 'No se pudo cargar el listado de usuarios.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  if (!isAdmin) {
    return (
      <section className="max-w-3xl w-full mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">Acceso restringido</h1>
        <p className="text-sm text-slate-500">
          La administración de cuentas y roles está reservada exclusivamente para usuarios con rol Administrador.
        </p>
      </section>
    );
  }

  const handleUserCreated = (newUser, message) => {
    setUsers((prev) => [newUser, ...prev.filter((u) => u.id !== newUser.id)]);
    setToastMessage(message || 'Usuario registrado exitosamente.');
  };

  return (
    <div className="max-w-6xl w-full mx-auto space-y-6">
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 bg-mineral-green-50 text-mineral-green-950 border border-mineral-green-200 p-4 rounded-lg shadow-md text-sm font-medium"
        >
          <CheckCircle2 className="w-5 h-5 text-mineral-green-700 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-mineral-green-50 border border-mineral-green-100 text-mineral-green-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Usuarios y roles
            </h1>
            <p className="text-sm text-slate-500">
              Aprovisionamiento y control de acceso de cuentas técnicas de NetMonitor.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="bg-mineral-green-700 hover:bg-mineral-green-800 text-white font-medium text-sm rounded-lg px-4 py-2 flex items-center justify-center gap-2 shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-mineral-green-700"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>+ Nuevo Usuario</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-mineral-green-700" aria-hidden="true" />
            <span>Cargando usuarios...</span>
          </div>
        ) : loadError ? (
          <div role="alert" className="p-6 flex items-center gap-2.5 text-sm text-red-700 bg-red-50">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No hay usuarios registrados todavía. Haz clic en «+ Nuevo Usuario» para crear el primero.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Correo electrónico</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-slate-600">{item.email}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {ROLE_LABELS[item.role] || item.role}
                    </td>
                    <td className="px-4 py-3">
                      {item.mustChangePassword ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          Pendiente de activación
                        </span>
                      ) : item.active ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString('es-EC')
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleUserCreated}
      />
    </div>
  );
}
