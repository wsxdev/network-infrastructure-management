import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, UserPlus, X } from 'lucide-react';
import { createUser } from '../../services/userService';

const NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;
const EMAIL_RFC_5321_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

function validateUserFields({ name, email, role }) {
  const errors = {};
  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (trimmedName.length < 2 || trimmedName.length > 100 || !NAME_REGEX.test(trimmedName)) {
    errors.name = 'Ingresa el nombre completo del funcionario.';
  }

  if (
    normalizedEmail.length < 5 ||
    normalizedEmail.length > 254 ||
    !EMAIL_RFC_5321_REGEX.test(normalizedEmail)
  ) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!['OPERATOR', 'ADMINISTRATOR'].includes(role)) {
    errors.role = 'Debes seleccionar un rol válido.';
  }

  return errors;
}

export function CreateUserModal({ isOpen, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('OPERATOR');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setName('');
    setEmail('');
    setRole('OPERATOR');
    setFieldErrors({});
    setServerError('');

    const timer = setTimeout(() => nameInputRef.current?.focus(), 0);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setServerError('');
    const errors = validateUserFields({ name, email, role });
    setFieldErrors(errors);

    if (errors.name) {
      nameInputRef.current?.focus();
      return;
    }
    if (errors.email) {
      emailInputRef.current?.focus();
      return;
    }
    if (errors.role) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await createUser({ name, email, role });
      onSuccess(response.data.user, response.message);
      onClose();
    } catch (error) {
      const status = error.response?.status;
      const payload = error.response?.data;

      if (status === 400 && Array.isArray(payload?.errors)) {
        const nextErrors = {};
        payload.errors.forEach((item) => {
          if (item.field) nextErrors[item.field] = item.message;
        });
        setFieldErrors(nextErrors);
      } else if (status === 409) {
        setServerError(
          payload?.message || 'Este correo electrónico ya se encuentra registrado en el sistema.'
        );
      } else if (status === 403) {
        setServerError(
          payload?.message || 'Acceso denegado: se requieren permisos de Administrador.'
        );
      } else {
        setServerError(
          payload?.message || 'Error interno al registrar usuario. Intenta nuevamente.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-user-modal-title"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-mineral-green-100 p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-mineral-green-50 border border-mineral-green-100 text-mineral-green-700 flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="create-user-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                Registrar nuevo usuario
              </h2>
              <p className="text-xs text-slate-500">
                Se generará una contraseña temporal segura con vigencia de 30 minutos.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="create-user-name"
              className="block text-sm font-medium text-slate-700"
            >
              Nombre completo *
            </label>
            <input
              ref={nameInputRef}
              id="create-user-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'create-user-name-error' : undefined}
              placeholder="Ej. Carlos Mendoza"
              className="w-full px-3.5 py-2.5 rounded-lg border border-mineral-green-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-mineral-green-700 focus:border-mineral-green-700"
            />
            {fieldErrors.name && (
              <p id="create-user-name-error" className="text-xs text-red-600 font-medium">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="create-user-email"
              className="block text-sm font-medium text-slate-700"
            >
              Correo electrónico *
            </label>
            <input
              ref={emailInputRef}
              id="create-user-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'create-user-email-error' : undefined}
              placeholder="usuario@organizacion.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-mineral-green-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-mineral-green-700 focus:border-mineral-green-700"
            />
            {fieldErrors.email && (
              <p id="create-user-email-error" className="text-xs text-red-600 font-medium">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="create-user-role"
              className="block text-sm font-medium text-slate-700"
            >
              Rol *
            </label>
            <select
              id="create-user-role"
              name="role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                if (fieldErrors.role) setFieldErrors((p) => ({ ...p, role: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.role)}
              aria-describedby={fieldErrors.role ? 'create-user-role-error' : undefined}
              className="w-full px-3.5 py-2.5 rounded-lg border border-mineral-green-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-mineral-green-700 focus:border-mineral-green-700"
            >
              <option value="OPERATOR">Operador de Red</option>
              <option value="ADMINISTRATOR">Administrador del Sistema</option>
            </select>
            {fieldErrors.role && (
              <p id="create-user-role-error" className="text-xs text-red-600 font-medium">
                {fieldErrors.role}
              </p>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-mineral-green-800 hover:bg-mineral-green-50 rounded-lg transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mineral-green-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-mineral-green-700 hover:bg-mineral-green-800 disabled:opacity-65 text-white rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-mineral-green-700"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{isSubmitting ? 'Creando...' : 'Crear Usuario'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
