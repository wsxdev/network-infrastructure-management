import React from 'react';
import { APP_BRAND } from '../config/brand';
import { LoginForm } from '../components/auth/LoginForm';

export function LoginPage() {
  return (
    <main className="min-h-screen bg-mineral-green-50 flex items-center justify-center p-4 font-sans">
      <section
        aria-label="Inicio de sesión"
        className="max-w-md w-full bg-white rounded-xl shadow-lg border border-mineral-green-100 p-8 space-y-6"
      >
        <div className="flex flex-col items-center text-center">
          <img
            src={APP_BRAND.logos.full}
            alt={`${APP_BRAND.name} - ${APP_BRAND.tagline}`}
            className="h-24 w-auto object-contain"
          />
        </div>

        <LoginForm />
      </section>
    </main>
  );
}
