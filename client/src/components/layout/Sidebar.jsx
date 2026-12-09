import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { SIDEBAR_NAVIGATION } from '../../config/navigation';
import { SidebarBrand } from './SidebarBrand';
import { SidebarNavItem } from './SidebarNavItem';
import { SidebarNavGroup } from './SidebarNavGroup';

function SidebarContent({ onNavigate }) {
  return (
    <div className="relative flex flex-col h-full bg-gradient-to-b from-mineral-green-900 via-mineral-green-950 to-[#0e1714] text-white select-none overflow-hidden">
      <SidebarBrand onNavigate={onNavigate} />

      <nav
        aria-label="Menú principal"
        className="relative z-10 flex-1 overflow-y-auto px-3 py-4 space-y-1.5"
      >
        {SIDEBAR_NAVIGATION.map((entry) =>
          entry.type === 'group' ? (
            <SidebarNavGroup
              key={entry.id}
              group={entry}
              onNavigate={onNavigate}
            />
          ) : (
            <SidebarNavItem
              key={entry.id}
              item={entry}
              onNavigate={onNavigate}
            />
          )
        )}
      </nav>

      {/* Onda decorativa sutil en la base del sidebar */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 90"
        className="pointer-events-none absolute bottom-0 left-0 w-full h-24 opacity-20"
        preserveAspectRatio="none"
      >
        <path
          d="M0,45 C65,15 140,85 260,30 L260,90 L0,90 Z"
          fill="#517b67"
        />
        <path
          d="M0,65 C85,40 165,90 260,55 L260,90 L0,90 Z"
          fill="#6b9681"
        />
      </svg>
    </div>
  );
}

export function Sidebar({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Sidebar fijo en escritorio */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-mineral-green-900/40">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Drawer móvil */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navegación principal"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar menú lateral"
              className="absolute top-4 right-3 z-20 p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-300"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent onNavigate={onClose} />
          </div>
        </div>
      )}
    </>
  );
}
