import React, { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import { connectSocket, disconnectSocket } from './lib/socket';
import Layout from './components/layout/Layout';
import AuthModal from './components/auth/AuthModal';
import AIAssistant from './components/ai/AIAssistant';
import useUIStore from './store/uiStore';
import {
  BookingPage, ConfirmPage, LoginPage, SignupPage, ProfilePage,
  TripsPage, WishlistPage, MessagesPage, CirclesPage, CircleDetail, AdminPanel
} from './pages/stubs.jsx';

// Lazy-loaded pages
const HomePage      = lazy(() => import('./pages/HomePage'));
const ExplorePage   = lazy(() => import('./pages/ExplorePage'));
const PropertyPage  = lazy(() => import('./pages/PropertyPage'));
const AIMatchPage   = lazy(() => import('./pages/AIMatchPage'));
const NotFoundPage  = lazy(() => import('./pages/NotFoundPage'));

// Stubs for host routes
import { AdminPanel as HostDash } from './pages/stubs.jsx';
const HostDashboard = lazy(() => Promise.resolve({ default: HostDash }));
const CreateListing = lazy(() => Promise.resolve({ default: HostDash }));
const EditListing   = lazy(() => Promise.resolve({ default: HostDash }));

// Loader fallback
const PageLoader = () => (
  <div className="page-loader">
    <div className="loader-ring" />
  </div>
);

// Protected route
const Protected = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  const { token, isAuthenticated } = useAuthStore();
  const { authModalOpen, aiAssistantOpen } = useUIStore();

  // Connect socket when authenticated
  useEffect(() => {
    if (isAuthenticated && token) {
      connectSocket(token);
    } else {
      disconnectSocket();
    }
  }, [isAuthenticated, token]);

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/"              element={<HomePage />} />
            <Route path="/explore"       element={<ExplorePage />} />
            <Route path="/property/:id"  element={<PropertyPage />} />
            <Route path="/ai-match"      element={<AIMatchPage />} />
            <Route path="/login"         element={<LoginPage />} />
            <Route path="/signup"        element={<SignupPage />} />

            {/* Authenticated routes */}
            <Route path="/booking/:id"   element={<Protected><BookingPage /></Protected>} />
            <Route path="/trips/confirm/:id" element={<Protected><ConfirmPage /></Protected>} />
            <Route path="/profile"       element={<Protected><ProfilePage /></Protected>} />
            <Route path="/trips"         element={<Protected><TripsPage /></Protected>} />
            <Route path="/wishlist"      element={<Protected><WishlistPage /></Protected>} />
            <Route path="/messages"      element={<Protected><MessagesPage /></Protected>} />
            <Route path="/circles"       element={<Protected><CirclesPage /></Protected>} />
            <Route path="/circles/:id"   element={<Protected><CircleDetail /></Protected>} />

            {/* Host routes */}
            <Route path="/host"              element={<Protected roles={['host','admin']}><HostDashboard /></Protected>} />
            <Route path="/host/listings/new" element={<Protected roles={['host','admin']}><CreateListing /></Protected>} />
            <Route path="/host/listings/:id" element={<Protected roles={['host','admin']}><EditListing /></Protected>} />

            {/* Admin */}
            <Route path="/admin" element={<Protected roles={['admin']}><AdminPanel /></Protected>} />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>

      {/* Global overlays */}
      {authModalOpen && <AuthModal />}
      {aiAssistantOpen && <AIAssistant />}
    </>
  );
}
