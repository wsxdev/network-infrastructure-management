import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { DevicesPage } from './pages/DevicesPage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { TopologyPage } from './pages/TopologyPage';
import { AlertsPage } from './pages/AlertsPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { UsersPage } from './pages/UsersPage';
import { SettingsPage } from './pages/SettingsPage';
import { ReportsPage } from './pages/ReportsPage';
import { AuditPage } from './pages/AuditPage';

export function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/dispositivos" element={<DevicesPage />} />
        <Route path="/descubrimiento" element={<DiscoveryPage />} />
        <Route path="/topologia" element={<TopologyPage />} />
        <Route path="/alertas" element={<AlertsPage />} />
        <Route path="/incidentes" element={<IncidentsPage />} />
        <Route path="/administracion/usuarios" element={<UsersPage />} />
        <Route path="/administracion/configuracion" element={<SettingsPage />} />
        <Route path="/reportes" element={<ReportsPage />} />
        <Route path="/auditoria" element={<AuditPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
