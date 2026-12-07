import React, { lazy, Suspense, useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import AuthModal from './components/auth/AuthModal';
import SupportCenter from './components/support/SupportCenter';
import Spinner from './components/common/Spinner';
import OnboardingModal from './components/OnboardingModal';

import Header from './components/Header';
import Footer from './components/Footer';
import Workspace from './components/Workspace';
import Hero from './components/Hero';
import CosmicPassport from './components/CosmicPassport';
import './components/observatory.css';
import './components/typography.css';
const CosmicReceipt = lazy(() => import('./components/payment/PaymentConfirmation'));
const ToastContainer = lazy(() => import('./components/common/ToastContainer'));
const NotificationManager = lazy(() => import('./components/NotificationManager'));
const MiniPlayer = lazy(() => import('./components/MiniPlayer'));

export type Hub = 'hubs' | 'control_room' | 'laboratory' | 'wisdom_treasury';

const MainApp: React.FC = () => {
  const { isAuthModalOpen, isConfirmationVisible } = useAuth();
  const [workspaceKey, setWorkspaceKey] = useState(0);
  return (
    <div className="observatory relative z-10">
      <Header activeHub="hubs" onBackToHubs={() => setWorkspaceKey(key => key + 1)} />
      <main className="mx-auto px-3 sm:px-6 py-6 sm:py-10">
        <Hero />
        <CosmicPassport />
        <div className="mt-12" id="topics"><Workspace key={workspaceKey} /></div>
      </main>
      <Footer />
      {isAuthModalOpen && <AuthModal />}
      <Suspense fallback={null}>
        {isConfirmationVisible && <CosmicReceipt />}
        <ToastContainer />
        <NotificationManager />
        <MiniPlayer />
      </Suspense>
      <SupportCenter />
      <OnboardingModal />
    </div>
  );
};

const App: React.FC = () => {
  const { sessionLoading, user } = useAuth();

  if (sessionLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-900">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <MainApp key={user?.id || 'anonymous'} />
    </div>
  );
};

export default App;