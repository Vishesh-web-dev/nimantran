import { BrowserRouter, Route, Routes } from 'react-router';
import { PageMessage } from './experience/PageStates';
import { DemoPage } from './pages/Demo';
import { InvitationPage } from './pages/Invitation';
import { LandingPage } from './pages/Landing';
import { PreviewPage } from './pages/Preview';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo/:theme" element={<DemoPage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/:slug" element={<InvitationPage />} />
        <Route path="/:slug/:code" element={<InvitationPage />} />
        <Route path="*" element={<PageMessage title="Page not found" text="This address doesn't lead to an invitation." action={{ href: '/', label: 'Go to the home page' }} />} />
      </Routes>
    </BrowserRouter>
  );
}
