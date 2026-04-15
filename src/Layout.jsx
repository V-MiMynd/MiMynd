import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import BadgeUnlockToast from '@/components/BadgeUnlockToast';
import { motion } from 'framer-motion';
import { BookOpen, Heart, Brain, Home, User, HeartHandshake, ChevronLeft } from 'lucide-react';

const navItems = [
  { name: 'Home', icon: Home, page: 'Home' },
  { name: 'Coping', icon: Brain, page: 'CopingMechanisms' },
  { name: 'Feelings', icon: Heart, page: 'Feelings' },
  { name: 'Studies', icon: BookOpen, page: 'Studies' },
  { name: 'Support', icon: HeartHandshake, page: 'TextTherapist' },
  { name: 'Profile', icon: User, page: 'Profile' },
];

const PAGE_TITLES = {
  Home: 'FlockMind',
  CopingMechanisms: 'Coping Tools',
  Feelings: 'My Feelings',
  Studies: 'Studies',
  TextTherapist: 'Support',
  Profile: 'Profile',
  SleepTracker: 'Sleep Tracker',
  LeafShop: 'Leaf Shop',
  HabitTracker: 'Habit Tracker',
  MindChat: 'MindChat',
  PeerVolunteer: 'Peer Volunteers',
  LicensedTherapist: 'Licensed Therapists',
  CallTherapist: 'Call a Therapist',
  VolunteerApplication: 'Volunteer Application',
  EmotionDiscovery: 'Emotion Discovery',
};

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();
  const hideNav = false;
  const isHome = currentPageName === 'Home';
  const title = PAGE_TITLES[currentPageName] || currentPageName;

  return (
    <div className="min-h-screen" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <style>{`
        :root {
          --sage-50: #f0f4f1;
          --sage-100: #dce5de;
          --sage-200: #b9cbbe;
          --sage-300: #92ad97;
          --sage-400: #6b9080;
          --sage-500: #577a6a;
          --sage-600: #456154;
          --sage-700: #384e44;
          --sage-800: #2e3f38;
          --sage-900: #27352f;
        }
        
        .bg-sage-50 { background-color: var(--sage-50); }
        .bg-sage-100 { background-color: var(--sage-100); }
        .bg-sage-200 { background-color: var(--sage-200); }
        .bg-sage-400 { background-color: var(--sage-400); }
        .bg-sage-500 { background-color: var(--sage-500); }
        .bg-sage-600 { background-color: var(--sage-600); }
        .bg-sage-700 { background-color: var(--sage-700); }
        
        .text-sage-100 { color: var(--sage-100); }
        .text-sage-400 { color: var(--sage-400); }
        .text-sage-600 { color: var(--sage-600); }
        .text-sage-700 { color: var(--sage-700); }
        
        .border-sage-400 { border-color: var(--sage-400); }
        
        .from-sage-50 { --tw-gradient-from: var(--sage-50); }
        .from-sage-100 { --tw-gradient-from: var(--sage-100); }
        .from-sage-400 { --tw-gradient-from: var(--sage-400); }
        .from-sage-500 { --tw-gradient-from: var(--sage-500); }
        .from-sage-600 { --tw-gradient-from: var(--sage-600); }
        
        .to-sage-50 { --tw-gradient-to: var(--sage-50); }
        .to-sage-200 { --tw-gradient-to: var(--sage-200); }
        .to-sage-600 { --tw-gradient-to: var(--sage-600); }
        .to-sage-700 { --tw-gradient-to: var(--sage-700); }
        
        .via-sage-50\\/30 { --tw-gradient-via: rgba(240, 244, 241, 0.3); }
        
        .shadow-sage-200\\/50 { --tw-shadow-color: rgba(185, 203, 190, 0.5); }
        
        .ring-sage-400 { --tw-ring-color: var(--sage-400); }
        
        .hover\\:bg-sage-700:hover { background-color: var(--sage-700); }
        .hover\\:from-sage-600:hover { --tw-gradient-from: var(--sage-600); }
        .hover\\:to-sage-700:hover { --tw-gradient-to: var(--sage-700); }
        .hover\\:text-sage-700:hover { color: var(--sage-700); }
        
        .focus\\:border-sage-400:focus { border-color: var(--sage-400); }
      `}</style>
      
      {/* Top Bar */}
      {!isHome && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-slate-100 flex items-center px-4 h-12" style={{ paddingTop: 'env(safe-area-inset-top)', height: 'calc(48px + env(safe-area-inset-top))' }}>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors mr-3"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <span className="font-semibold text-slate-800 flex-1 text-center pr-12 text-sm">{title}</span>
        </div>
      )}

      <BadgeUnlockToast />
      <div style={!isHome ? { marginTop: 'calc(48px + env(safe-area-inset-top))' } : {}}>
      {children}
      </div>
      
      {/* Bottom Navigation */}
      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-100 px-2 pb-safe z-50">
          <div className="max-w-md mx-auto flex justify-around py-2">
            {navItems.map((item) => {
              const isActive = currentPageName === item.page;
              return (
                <Link
                  key={item.name}
                  to={createPageUrl(item.page)}
                  className="relative flex flex-col items-center py-2 px-3"
                  onClick={e => { if (e.target instanceof SVGElement) e.target.blur(); }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute inset-0 bg-sage-50 rounded-xl"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <item.icon className={`w-5 h-5 relative z-10 pointer-events-none ${
                    isActive ? 'text-sage-600' : 'text-slate-400'
                  }`} />
                  <span className={`text-xs mt-1 relative z-10 pointer-events-none ${
                    isActive ? 'text-sage-600 font-medium' : 'text-slate-400'
                  }`}>
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}