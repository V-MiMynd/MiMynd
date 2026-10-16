import React from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import PageNotFound from './lib/PageNotFound';
import LeafShop from './pages/LeafShop';
import SchoolModeHub from './pages/SchoolModeHub';
import Support from './pages/Support';
import CrisisSupport from './pages/CrisisSupport';
import AgeGate from './pages/AgeGate';
import VerifyEmail from './pages/VerifyEmail';
import EmergencyContactSetup from './pages/EmergencyContactSetup';
import FeedbackImpact from './pages/FeedbackImpact';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import ThemeProvider from './components/ThemeProvider';
import BiomeTransitionOverlay from '@/components/BiomeTransitionOverlay';
import FloatingParticles from '@/components/FloatingParticles';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { CONSENT_VERSION } from '@/lib/consentVersion';
import CrisisDialGuard from '@/components/CrisisDialGuard';
import HomeYounger from './pages/HomeYounger';
import { isYoungerProfile } from '@/lib/age';
import { isYoungerPathAllowed } from '@/lib/youngerPath';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const location = useLocation();
  const { data: themeProfile, isSuccess: profileReady } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    }
  });
  const { data: emergencyContacts = [], isSuccess: contactsReady } = useQuery({
    queryKey: ['emergencyContacts'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.EmergencyContact.filter({ created_by: user.email }, 'sort_order', 5);
    }
  });
  // Email 2-step check at sign-in. The record behind it is admin-only, so the
  // app asks the backend rather than trusting a user-editable profile field.
  const { data: verification, isSuccess: verificationReady } = useQuery({
    queryKey: ['emailVerificationStatus'],
    queryFn: async () => (await base44.functions.invoke('getEmailVerificationStatus', {})).data,
  });
  // The gates are on: a signed-in user confirms their age, agrees to the
  // Privacy Policy and Terms of Use, then passes the emailed 2-step code before
  // the app opens.
  const GATE_ENABLED = true;
  const ageConfirmed = !GATE_ENABLED || (themeProfile?.age_confirmed === true && themeProfile?.consent_version === CONSENT_VERSION);
  const activeTheme = themeProfile?.active_theme || 'default';
  const isYounger = isYoungerProfile(themeProfile);
  // Eagerly apply on profile load so the theme is correct immediately
  React.useEffect(() => {
    if (themeProfile?.active_theme) {
      import('@/components/ThemeProvider').then(({ applyTheme }) => applyTheme(themeProfile.active_theme));
    }
  }, [themeProfile?.active_theme]);
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Age & consent gate: authenticated users must confirm their age and agree to
  // the Privacy Policy and Terms of Use before reaching the app. Policy pages
  // stay reachable so the gate can link to them.
  const GATE_ALLOWED = ['/AgeGate', '/VerifyEmail', '/PrivacyPolicy', '/TermsOfService', '/EmergencyContactSetup'];
  if (profileReady && !ageConfirmed && !GATE_ALLOWED.includes(location.pathname)) {
    return <Navigate to="/AgeGate" replace />;
  }
  // Agreeing to the policies is not enough on its own: the 2-step code emailed
  // to the address they signed in with must be entered before the app opens.
  // Until the backend answers, the gate stays as it is, so a failed lookup can
  // never lock anyone out.
  const emailVerified = verification?.verified === true;
  if (profileReady && ageConfirmed && verificationReady && !emailVerified && !GATE_ALLOWED.includes(location.pathname)) {
    return <Navigate to="/VerifyEmail" replace />;
  }
  // An emergency contact is required before using the app.
  if (profileReady && ageConfirmed && contactsReady && emergencyContacts.length === 0 && !GATE_ALLOWED.includes(location.pathname)) {
    return <Navigate to="/EmergencyContactSetup" replace />;
  }
  // The younger path: under-13 users stay inside MiMynd, but only the smaller,
  // safer side of it. Anything else sends them back to their own dashboard.
  if (profileReady && isYounger && !isYoungerPathAllowed(location.pathname)) {
    return <Navigate to="/" replace />;
  }

  // Render the main app
  return (
    <ThemeProvider themeKey={activeTheme}>
    <BiomeTransitionOverlay themeKey={activeTheme} />
    <div className="fixed inset-0 bg-background -z-10 pointer-events-none" aria-hidden />
    <FloatingParticles theme={activeTheme} />
    <AnimatePresence mode="wait" initial={false}>
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName={mainPageKey}>
            {isYounger ? <HomeYounger /> : <MainPage />}
          </LayoutWrapper>
        </motion.div>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <LayoutWrapper currentPageName={path}>
                <Page />
              </LayoutWrapper>
            </motion.div>
          }
        />
      ))}
      <Route path="/SchoolModeHub" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName="SchoolModeHub"><SchoolModeHub /></LayoutWrapper>
        </motion.div>
      } />
      <Route path="/LeafShop" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName="LeafShop"><LeafShop /></LayoutWrapper>
        </motion.div>
      } />
      <Route path="/Support" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName="Support"><Support /></LayoutWrapper>
        </motion.div>
      } />
      <Route path="/CrisisSupport" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName="CrisisSupport"><CrisisSupport /></LayoutWrapper>
        </motion.div>
      } />
      <Route path="/AgeGate" element={
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
          <AgeGate />
        </motion.div>
      } />
      <Route path="/VerifyEmail" element={
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
          <VerifyEmail />
        </motion.div>
      } />
      <Route path="/PrivacyPolicy" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName="PrivacyPolicy"><PrivacyPolicy /></LayoutWrapper>
        </motion.div>
      } />
      <Route path="/TermsOfService" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName="TermsOfService"><TermsOfService /></LayoutWrapper>
        </motion.div>
      } />
      <Route path="/EmergencyContactSetup" element={
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
          <EmergencyContactSetup />
        </motion.div>
      } />
      <Route path="/FeedbackImpact" element={
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          <LayoutWrapper currentPageName="FeedbackImpact"><FeedbackImpact /></LayoutWrapper>
        </motion.div>
      } />
      <Route path="/TextTherapist" element={<Navigate to="/Support" replace />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </AnimatePresence>
    </ThemeProvider>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <CrisisDialGuard />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App