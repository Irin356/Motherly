import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getHealthStatus } from './api/client';
import { AppShell } from './components/layout/AppShell';
import { MOTHERLY_MODULES } from './config/modules';
import { CasesPage } from './pages/CasesPage';
import { ContinuityPage } from './pages/ContinuityPage';
import { DangerSignPage } from './pages/DangerSignPage';
import { DashboardPage } from './pages/DashboardPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { ReferralPage } from './pages/ReferralPage';
import { RegistrationPage } from './pages/RegistrationPage';
import { ResearchLabPage } from './pages/ResearchLabPage';
import { VoiceCarePage } from './pages/VoiceCarePage';

export function App() {
  const [apiStatusLabel, setApiStatusLabel] = useState<string>('Checking API...');

  useEffect(() => {
    let active = true;
    getHealthStatus()
      .then((health) => {
        if (active) {
          setApiStatusLabel(`API Online · ${health.aiProviderMode}`);
        }
      })
      .catch(() => {
        if (active) {
          setApiStatusLabel('API Offline');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const plannedModules = MOTHERLY_MODULES.filter(
    (m) => m.status === 'planned'
  );

  return (
    <BrowserRouter>
      <AppShell apiStatusLabel={apiStatusLabel}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/registration" element={<RegistrationPage />} />
          <Route path="/cases" element={<CasesPage />} />
          <Route path="/voicecare" element={<VoiceCarePage />} />
          <Route path="/dangersign" element={<DangerSignPage />} />
          <Route path="/referral" element={<ReferralPage />} />
          <Route path="/relay" element={<ReferralPage />} />
          <Route path="/guardian" element={<ReferralPage />} />
          <Route path="/continuity" element={<ContinuityPage />} />
          <Route path="/research" element={<ResearchLabPage />} />
          {plannedModules.map((mod) => (
            <Route
              key={mod.id}
              path={mod.path}
              element={<ModulePlaceholderPage module={mod} />}
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
