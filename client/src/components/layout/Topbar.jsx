import React from 'react';
import {
  Menu,
  ChevronDown,
  Bell,
  HelpCircle
} from 'lucide-react';
import { APP_BRAND } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';

const ROLE_LABELS = {
  ADMINISTRATOR: 'Administrador',
  OPERATOR: 'Operador'
};

function getInitials(name, email) {
  const source = (name || email || 'NM').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Topbar({ onOpenMenu }) {
  const { user } = useAuth();
  const displayName = user?.name || user?.email || 'Usuario';
  const roleLabel = ROLE_LABELS[user?.role] || 'Operador';
  const initials = getInitials(user?.name, user?.email);
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Izquierda: botón móvil + contexto de red general */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menú lateral"
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-600"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          aria-label="Selector de entorno de red"
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-50 transition-colors text-left min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-600"
        >
          <div className="w-9 h-9 rounded-xl bg-mineral-green-50 border border-mineral-green-100 flex items-center justify-center p-1.5 shrink-0">
            <img
              src={APP_BRAND.logos.mark}
              alt={`Isotipo de ${APP_BRAND.name}`}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-slate-900 leading-tight truncate">
              {APP_BRAND.defaultSiteName}
            </span>
            <span className="block text-[11px] text-slate-500 font-medium truncate">
              {APP_BRAND.defaultSiteSubtitle}
            </span>
          </div>
          <ChevronDown
            className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Derecha: notificaciones, ayuda y perfil */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          aria-label="Notificaciones"
          title="Notificaciones"
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-600"
        >
          <Bell className="w-5 h-5" />
        </button>

        <button
          type="button"
          aria-label="Ayuda"
          title="Ayuda"
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-600"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

        <button
          type="button"
          aria-label="Menú de usuario"
          className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-600"
        >
          <div className="w-8 h-8 rounded-full bg-mineral-green-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="hidden sm:block text-left leading-tight">
            <span className="block text-xs font-semibold text-slate-900">
              {displayName}
            </span>
            <span className="block text-[11px] text-slate-500">
              {roleLabel}
            </span>
          </div>
          <ChevronDown
            className="w-4 h-4 text-slate-400 hidden sm:block"
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}
