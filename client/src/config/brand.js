import logoFull from '../assets/netmonitor-logo.png';
import logoMark from '../assets/netmonitor-isotipo.png';

/**
 * Identidad visual y textos centralizados de NetMonitor.
 */
export const APP_BRAND = Object.freeze({
  name: 'NetMonitor',
  tagline: 'Monitoreo y administración de redes',
  sidebarSubtitle: 'Administración de Redes',
  defaultSiteName: 'Red Principal',
  defaultSiteSubtitle: 'Infraestructura Local',
  description:
    'Plataforma centralizada para el descubrimiento, monitoreo y administración de infraestructura de red.',
  metaDescription:
    'NetMonitor es una plataforma centralizada para el descubrimiento, monitoreo y administración de dispositivos e infraestructura de red.',
  pageTitle: 'NetMonitor',
  environmentLabel: 'Entorno preparado',
  projectStatusLabel: 'Entorno inicial configurado',
  footerNote: 'NetMonitor · Entorno de desarrollo',
  logos: Object.freeze({
    full: logoFull,
    mark: logoMark
  })
});
