/**
 * Middleware de autorización basada en roles (RBAC).
 * @param {string[]} allowedRoles - Lista de roles autorizados
 */
export function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado: se requieren permisos de Administrador.'
      });
    }
    return next();
  };
}
