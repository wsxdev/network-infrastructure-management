import React from 'react';
import { APP_BRAND } from '../config/brand';

export function HomePage() {
  return (
    <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col items-center justify-center gap-4">
      <section
        aria-labelledby="welcome-title"
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center shadow-xs space-y-5 max-w-lg w-full"
      >
        <div className="w-16 h-16 rounded-2xl bg-mineral-green-50 flex items-center justify-center mx-auto border border-mineral-green-100 p-2.5">
          <img
            src={APP_BRAND.logos.mark}
            alt={`Isotipo oficial de ${APP_BRAND.name}`}
            className="w-full h-full object-contain"
          />
        </div>

        <div className="space-y-1.5">
          <h1
            id="welcome-title"
            className="text-xl font-bold text-slate-900 tracking-tight"
          >
            Bienvenido a {APP_BRAND.name}
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            {APP_BRAND.description}
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 text-left text-xs text-slate-600">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <span className="font-semibold text-slate-700">
              Estado del proyecto:
            </span>
            <span className="text-mineral-green-700 font-bold">
              {APP_BRAND.projectStatusLabel}
            </span>
          </div>
        </div>
      </section>

      <p className="text-xs text-slate-400 font-medium tracking-wide text-center">
        {APP_BRAND.footerNote}
      </p>
    </div>
  );
}
