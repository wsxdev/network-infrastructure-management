import {
  Home,
  Activity,
  LayoutDashboard,
  Monitor,
  Radar,
  Share2,
  Bell,
  AlertTriangle,
  Settings,
  Users,
  Sliders,
  FileBarChart2,
  FileText
} from 'lucide-react';

/**
 * Estructura centralizada del menú lateral de NetMonitor.
 * Cada ruta apunta a un módulo independiente en src/pages/ para facilitar
 * el trabajo paralelo del equipo según el Product Backlog.
 */
export const SIDEBAR_NAVIGATION = [
  {
    id: 'home',
    type: 'link',
    label: 'Inicio',
    path: '/',
    icon: Home
  },
  {
    id: 'monitoring',
    type: 'group',
    label: 'Monitoreo',
    icon: Activity,
    defaultOpen: true,
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard
      },
      {
        id: 'devices',
        label: 'Dispositivos',
        path: '/dispositivos',
        icon: Monitor
      },
      {
        id: 'discovery',
        label: 'Descubrimiento',
        path: '/descubrimiento',
        icon: Radar
      },
      {
        id: 'topology',
        label: 'Topología',
        path: '/topologia',
        icon: Share2
      },
      {
        id: 'alerts',
        label: 'Alertas',
        path: '/alertas',
        icon: Bell
      },
      {
        id: 'incidents',
        label: 'Incidentes',
        path: '/incidentes',
        icon: AlertTriangle
      }
    ]
  },
  {
    id: 'administration',
    type: 'group',
    label: 'Administración',
    icon: Settings,
    defaultOpen: true,
    items: [
      {
        id: 'users',
        label: 'Usuarios y roles',
        path: '/administracion/usuarios',
        icon: Users
      },
      {
        id: 'settings',
        label: 'Configuración',
        path: '/administracion/configuracion',
        icon: Sliders
      }
    ]
  },
  {
    id: 'reports',
    type: 'link',
    label: 'Reportes',
    path: '/reportes',
    icon: FileBarChart2
  },
  {
    id: 'audit',
    type: 'link',
    label: 'Auditoría',
    path: '/auditoria',
    icon: FileText
  }
];
