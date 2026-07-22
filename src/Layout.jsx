import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import BadgeUnlockToast from '@/components/BadgeUnlockToast';
import LeafRewardToast from '@/components/LeafRewardToast';
import { motion } from 'framer-motion';
import { Heart, Brain, Home, User, Leaf, ChevronLeft, BookOpen } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { getBiome, ICON_MAP } from '@/lib/biomeCurrency';
import FloatingParticles from '@/components/FloatingParticles';

const navItems = [
  { name: 'Home', icon: Home, page: 'Home', path: '/' },
  { name: 'Coping', icon: Brain, page: 'CopingMechanisms', path: '/CopingMechanisms' },
  { name: 'Feelings', icon: Heart, page: 'Feelings', path: '/Feelings' },
  { name: 'School', icon: BookOpen, page: 'SchoolModeHub', path: '/SchoolModeHub' },
  { name: 'Shop', icon: Leaf, page: 'LeafShop', path: '/LeafShop' },
  { name: 'Profile', icon: User, page: 'Profile', path: '/Profile' },
];

const PAGE_TITLES = {
  Home: 'FlockMind',
  CopingMechanisms: 'Coping Tools',
  Feelings: 'My Feelings',
  TextTherapist: 'Support',
  Profile: 'Profile',
  SleepTracker: 'Sleep Tracker',
  LeafShop: 'Shop',
  HabitTracker: 'Habit Tracker',
  SchoolModeHub: 'School Mode Hub',
  MindChat: 'MindChat',
  PeerVolunteer: 'Peer Volunteers',
  LicensedTherapist: 'Licensed Therapists',
  CallTherapist: 'Call a Therapist',
  VolunteerApplication: 'Volunteer Application',
  EmotionDiscovery: 'Emotion Discovery',
};

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      try {
        const u = await base44.auth.me();
        const p = await base44.entities.UserProfile.filter({ created_by: u.email });
        return p[0] || null;
      } catch { return null; }
    },
    retry: false,
    staleTime: 30000,
  });
  const shopIcon = ICON_MAP[getBiome(profile?.active_theme || 'default').icon] || Leaf;
  const hideNav = false;
  const isHome = currentPageName === 'Home';
  const title = PAGE_TITLES[currentPageName] || currentPageName;

  return (
    <div className="min-h-screen" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <FloatingParticles theme={profile?.active_theme || 'default'} />

      {/* Top Bar */}
      {!isHome && (
        <div className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b border-white/40 flex items-center px-2 h-12" style={{ paddingTop: 'env(safe-area-inset-top)', height: 'calc(48px + env(safe-area-inset-top))', background: 'rgba(255,255,255,0.85)' }}>
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-0.5 text-primary font-semibold text-sm px-2 py-1.5 rounded-xl hover:bg-primary/10 active:bg-primary/20 transition-colors min-w-[56px]"
            aria-label="Go back"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>
          <span className="font-black text-slate-800 flex-1 text-center text-base tracking-tight">{title}</span>
          {/* Spacer to balance the back button */}
          <div className="min-w-[56px]" />
        </div>
      )}

      <BadgeUnlockToast />
      <LeafRewardToast />
      <div style={!isHome ? { marginTop: 'calc(48px + env(safe-area-inset-top))' } : {}}>
      {children}
      </div>
      
      {/* Bottom Navigation */}
      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-safe" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
          <div className="max-w-md mx-auto">
            <div className="flex justify-around items-center rounded-3xl px-2 py-2 shadow-2xl border border-primary/20" style={{ background: 'hsl(var(--primary) / 0.08)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
              {navItems.map((item) => {
                const isActive = currentPageName === item.page;
                const Icon = item.name === 'Shop' ? shopIcon : item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path || createPageUrl(item.page)}
                    className="relative flex flex-col items-center py-1.5 px-3 rounded-2xl transition-all"
                    onClick={e => { if (e.target instanceof SVGElement) e.target.blur(); window.scrollTo({ top: 0 }); }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="navIndicator"
                        className="absolute inset-0 rounded-2xl"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
                        transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    <Icon className={`w-5 h-5 relative z-10 pointer-events-none ${
                      isActive ? 'text-white' : 'text-foreground/60'
                    }`} />
                    <span className={`text-xs mt-0.5 relative z-10 pointer-events-none font-semibold ${
                      isActive ? 'text-white' : 'text-foreground/60'
                    }`}>
                      {item.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}