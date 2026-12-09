import React from 'react';

export function ModulePlaceholder({ icon: Icon, title, description, section }) {
  return (
    <section className="max-w-4xl w-full mx-auto flex-1 flex flex-col justify-center">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-start gap-4">
          {Icon && (
            <div className="w-12 h-12 rounded-2xl bg-mineral-green-50 border border-mineral-green-100 text-mineral-green-700 flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0 space-y-1">
            {section && (
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-mineral-green-700">
                {section}
              </span>
            )}
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Vista base preparada para desarrollo por módulo</span>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
            Pendiente de implementación
          </span>
        </div>
      </div>
    </section>
  );
}
