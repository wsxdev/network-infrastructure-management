import React from 'react';
import { Link } from 'react-router-dom';
import { APP_BRAND } from '../../config/brand';

export function SidebarBrand({ onNavigate }) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="flex items-center gap-3 px-4 py-5 border-b border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-300"
    >
      <div className="w-12 h-12 flex items-center justify-center shrink-0">
        <img
          src={APP_BRAND.logos.mark}
          alt={`Isotipo de ${APP_BRAND.name}`}
          className="w-full h-full object-contain"
        />
      </div>
      <div className="min-w-0">
        <span className="block text-base font-bold text-white tracking-tight leading-tight truncate">
          {APP_BRAND.name}
        </span>
        <span className="block text-[11px] text-mineral-green-200/80 font-medium truncate">
          {APP_BRAND.sidebarSubtitle}
        </span>
      </div>
    </Link>
  );
}
