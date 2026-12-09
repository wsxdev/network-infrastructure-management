import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { APP_BRAND } from './config/brand';

export function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shadow-xs sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-mineral-green-50 border border-mineral-green-100 flex items-center justify-center p-1.5 shrink-0">
            <img
              src={APP_BRAND.logos.mark}
              alt={`Isotipo de ${APP_BRAND.name}`}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <span className="block font-bold text-slate-900 tracking-tight text-base leading-tight truncate">
              {APP_BRAND.name}
            </span>
            <p className="text-[11px] text-slate-500 font-medium truncate">
              {APP_BRAND.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{APP_BRAND.environmentLabel}</span>
          </span>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-4xl mx-auto w-full flex flex-col items-center justify-center gap-4">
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
            <h1 id="welcome-title" className="text-xl font-bold text-slate-900 tracking-tight">
              Bienvenido a {APP_BRAND.name}
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              {APP_BRAND.description}
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 text-left text-xs text-slate-600">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <span className="font-semibold text-slate-700">Estado del proyecto:</span>
              <span className="text-mineral-green-700 font-bold">
                {APP_BRAND.projectStatusLabel}
              </span>
            </div>
          </div>
        </section>

        <p className="text-xs text-slate-400 font-medium tracking-wide text-center">
          {APP_BRAND.footerNote}
        </p>
      </main>
    </div>
  );
}

export default App;
