import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Clock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const EMAIL_RFC_5321_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

function validateLoginFields(email, password) {
  const errors = {};
  const normalizedEmail = email.trim().toLowerCase();

  if (
    normalizedEmail.length < 5 ||
    normalizedEmail.length > 254 ||
    !EMAIL_RFC_5321_REGEX.test(normalizedEmail)
  ) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!password || password.length < 1) {
    errors.password = 'Ingresa tu contraseña.';
  }

  return errors;
}

export function LoginForm() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverAlert, setServerAlert] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setServerAlert(null);
    const errors = validateLoginFields(email, password);
    setFieldErrors(errors);

    if (errors.email) {
      emailInputRef.current?.focus();
      return;
    }
    if (errors.password) {
      passwordInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const authenticatedUser = await login({ email, password });
      if (authenticatedUser.mustChangePassword) {
        navigate('/change-password', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      const status = error.response?.status;
      const payload = error.response?.data;

      if (status === 403 && payload?.code === 'ACCOUNT_LOCKED') {
        const mins = payload.remainingMinutes ?? 3;
        setServerAlert({
          variant: 'warning',
          message: `Cuenta bloqueada temporalmente por seguridad. Intenta nuevamente en ${mins} minuto${mins === 1 ? '' : 's'}.`
        });
      } else if (status === 401) {
        setServerAlert({
          variant: 'error',
          message: payload?.message || 'El correo o la contraseña son incorrectos.'
        });
      } else if (status === 429) {
        setServerAlert({
          variant: 'error',
          message: payload?.message || 'Demasiadas solicitudes. Intenta nuevamente en 1 minuto.'
        });
      } else if (status === 400) {
        setServerAlert({
          variant: 'error',
          message: payload?.message || 'Datos de entrada inválidos.'
        });
      } else {
        setServerAlert({
          variant: 'error',
          message: 'No fue posible iniciar sesión en este momento. Intenta nuevamente.'
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverAlert && (
        <div
          role="alert"
          className={
            serverAlert.variant === 'warning'
              ? 'flex items-start gap-2.5 p-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs leading-relaxed'
              : 'flex items-start gap-2.5 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs leading-relaxed'
          }
        >
          {serverAlert.variant === 'warning' ? (
            <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{serverAlert.message}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="login-email"
          className="block text-sm font-medium text-slate-700"
        >
          Correo electrónico
        </label>
        <input
          ref={emailInputRef}
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
          placeholder="usuario@organizacion.com"
          className="w-full px-3.5 py-2.5 rounded-lg border border-mineral-green-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-mineral-green-700 focus:border-mineral-green-700"
        />
        {fieldErrors.email && (
          <p id="login-email-error" className="text-xs text-red-600 font-medium">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="login-password"
          className="block text-sm font-medium text-slate-700"
        >
          Contraseña
        </label>
        <div className="relative">
          <input
            ref={passwordInputRef}
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
            placeholder="Ingresa tu contraseña"
            className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-mineral-green-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-mineral-green-700 focus:border-mineral-green-700"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-700 rounded-r-lg"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {fieldErrors.password && (
          <p id="login-password-error" className="text-xs text-red-600 font-medium">
            {fieldErrors.password}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Link
          to="/forgot-password"
          className="text-xs font-medium text-mineral-green-700 hover:text-mineral-green-800 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-700 rounded"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full inline-flex items-center justify-center gap-2 bg-mineral-green-700 hover:bg-mineral-green-800 disabled:opacity-65 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-lg py-2.5 px-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-mineral-green-700"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span>{isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}</span>
      </button>
    </form>
  );
}
