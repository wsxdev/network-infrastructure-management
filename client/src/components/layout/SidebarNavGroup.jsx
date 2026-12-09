import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { SidebarNavItem } from './SidebarNavItem';

export function SidebarNavGroup({ group, onNavigate }) {
  const [isOpen, setIsOpen] = useState(Boolean(group.defaultOpen));
  const Icon = group.icon;

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-mineral-green-100/90 hover:bg-white/10 hover:text-white transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-300"
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon className="w-4 h-4 shrink-0 opacity-90" aria-hidden="true" />
          <span className="truncate">{group.label}</span>
        </span>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 shrink-0 opacity-75" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-4 h-4 shrink-0 opacity-75" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div className="space-y-0.5">
          {group.items.map((child) => (
            <SidebarNavItem
              key={child.id}
              item={child}
              nested
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
