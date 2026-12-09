import React from 'react';
import { NavLink } from 'react-router-dom';

export function SidebarNavItem({ item, nested = false, badgeCount, onNavigate }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          'group flex items-center justify-between gap-2.5 rounded-xl text-sm font-medium transition-colors duration-150',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-300',
          nested ? 'pl-9 pr-3 py-2' : 'px-3.5 py-2.5',
          isActive
            ? 'bg-mineral-green-600/90 text-white shadow-sm'
            : 'text-mineral-green-100/85 hover:bg-white/10 hover:text-white'
        ].join(' ')
      }
    >
      <span className="flex items-center gap-3 min-w-0">
        <Icon className="w-4 h-4 shrink-0 opacity-90" aria-hidden="true" />
        <span className="truncate">{item.label}</span>
      </span>

      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-noc-down text-white">
          {badgeCount}
        </span>
      )}
    </NavLink>
  );
}
