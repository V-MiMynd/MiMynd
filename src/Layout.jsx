import { useRef, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import BadgeUnlockToast from '@/components/BadgeUnlockToast';
import LeafRewardToast from '@/components/LeafRewardToast';
import { motion } from 'framer-motion';
import { Heart, Brain, Home, User, Leaf, ChevronLeft, BookOpen, LifeBuoy } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { getBiome, ICON_MAP } from '@/lib/biomeCurrency';
import { getActiveSchoolWeek, subscribeToSchoolWeek } from '@/lib/schoolWeek';
import HelpAlwaysHere from '@/components/HelpAlwaysHere';
import FeedbackButton from '@/components/FeedbackButton';
import EmergencyAlertNotice from '@/components/EmergencyAlertNotice';
import EmergencyContactsButton from '@/components/EmergencyContactsButton';
import LowMoodHelpPrompt from '@/components/LowMoodHelpPrompt';
import PushSubscriptionSync from '@/components/PushSubscriptionSync';
import NotificationPermissionPrompt from '@/components/NotificationPermissionPrompt';
import EmergencyContactsSync from '@/components/EmergencyContactsSync';
import SchoolHolidayApply from '@/components/SchoolHolidayApply';
import InstallAppPrompt from '@/components/InstallAppPrompt';
import { isSwipeLocked } from '@/lib/swipeLock';
import { isYoungerProfile } from '@/lib/age';


const navItems = [
  { name: 'Home', icon: Home, page: 'Home', path: '/' },
  { name: 'Coping', icon: Brain, page: 'CopingMechanisms', path: '/CopingMechanisms' },
  { name: 'Feelings', icon: Heart, page: 'Feelings', path: '/Feelings' },
  { name: 'School', icon: BookOpen, page: 'SchoolModeHub', path: '/SchoolModeHub' },
  { name: 'Shop', icon: Leaf, page: 'LeafShop', path: '/LeafShop' },
  { name: 'Crisis', icon: LifeBuoy, page: 'CrisisSupport', path: '/CrisisSupport' },
  { name: 'Profile', icon: User, page: 'Profile', path: '/Profile' },
];

// The younger path (under 13) keeps only the small, safe set of tabs: check in,
// calm down, get help, and their own account. No shop, no school tools, no
// chats with strangers.
const youngerNavItems = [
  { name: 'Home', icon: Home, page: 'Home', path: '/' },
  { name: 'Calm', icon: Brain, page: 'CopingMechanisms', path: '/CopingMechanisms' },
  { name: 'Mood', icon: Heart, page: 'Feelings', path: '/Feelings' },
  { name: 'Help', icon: LifeBuoy, page: 'CrisisSupport', path: '/CrisisSupport' },
  { name: 'Me', icon: User, page: 'Profile', path: '/Profile' },
];

const PAGE_TITLES = {
  Home: 'MiMynd',
  CopingMechanisms: 'Coping Tools',
  Feelings: 'My Feelings',
  Support: 'Support',
  CrisisSupport: 'Crisis Support',
  Profile: 'Profile',
  SleepTracker: 'Sleep Tracker',
  LeafShop: 'Shop',
  SchoolModeHub: 'School Mode Hub',
  PrivacyPolicy: 'Privacy Policy',
  TermsOfService: 'Terms of Use',
};

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const touchActive = useRef(false);

  const onSwipeStart = (e) => {
    const t = e.touches[0];
    touchStartX.current = t.clientX;
    touchStartY.current = t.clientY;
    touchActive.current = true;
  };
  const onSwipeEnd = (e) => {
    if (!touchActive.current) return;
    touchActive.current = false;
    // Don't swipe-nav while a fullscreen modal (check-in / coping tool) is open.
    if (isSwipeLocked()) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX.current;
    const dy = t.clientY - touchStartY.current;
    // Only react to clearly horizontal, deliberate swipes
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const idx = items.findIndex((i) => i.page === currentPageName);
    if (idx === -1) return;
    if (dx > 0) {
      // swipe right → previous tab (e.g. Coping → Home)
      const prev = items[idx - 1];
      if (prev) navigate(prev.path);
    } else {
      // swipe left → next tab
      const next = items[idx + 1];
      if (next) navigate(next.path);
    }
  };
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
  // The School tab wears the icon of the week the user set for themselves, so
  // the bar reflects their week the moment they change it.
  const [schoolWeek, setSchoolWeek] = useState(getActiveSchoolWeek);
  useEffect(() => subscribeToSchoolWeek(setSchoolWeek), []);
  const schoolIcon = schoolWeek?.icon || BookOpen;
  const isYounger = isYoungerProfile(profile);
  const items = isYounger ? youngerNavItems : navItems;
  const hideNav = false;
  const isHome = currentPageName === 'Home';
  const title = PAGE_TITLES[currentPageName] || currentPageName;

  // Scroll restoration: remember each page's scroll position and restore it
  // when swapping bottom-nav tabs, so users keep their place instead of
  // snapping back to the top every time.
  const scrollMemory = useRef({});
  useEffect(() => {
    const onScroll = () => { scrollMemory.current[currentPageName] = window.scrollY; };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPageName]);
  useEffect(() => {
    const saved = scrollMemory.current[currentPageName] || 0;
    const restore = () => window.scrollTo({ top: saved });
    requestAnimationFrame(restore);
    const t = setTimeout(restore, 250);
    return () => clearTimeout(t);
  }, [currentPageName]);

  return (
    <div className="min-h-screen" data-preserve-bg style={{ paddingTop: 'env(safe-area-inset-top)' }}>


      {/* Top Bar */}
      {!isHome && (
        <div className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl flex items-center px-2 h-12" style={{ paddingTop: 'env(safe-area-inset-top)', height: 'calc(48px + env(safe-area-inset-top))', background: 'hsl(var(--card) / 0.9)', borderBottom: '1px solid hsl(var(--border))' }}>
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-0.5 text-primary font-semibold text-sm px-2 py-1.5 rounded-xl hover:bg-primary/10 active:bg-primary/20 transition-colors min-w-[56px]"
            aria-label="Go back"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>
          <span className="font-black text-foreground flex-1 text-center text-base tracking-tight">{title}</span>
          {/* Spacer to balance the back button */}
          <div className="min-w-[56px]" />
        </div>
      )}

      <BadgeUnlockToast />
      <LeafRewardToast />
      <PushSubscriptionSync />
      <NotificationPermissionPrompt />
      <EmergencyContactsSync />
      <SchoolHolidayApply />
      <div className="relative z-10" style={!isHome ? { marginTop: 'calc(48px + env(safe-area-inset-top))' } : {}} onTouchStart={onSwipeStart} onTouchEnd={onSwipeEnd}>
      <EmergencyAlertNotice />
      <InstallAppPrompt />
      {children}
      </div>
      
      <HelpAlwaysHere hidden={currentPageName === 'CrisisSupport'} />
      <EmergencyContactsButton hidden={currentPageName === 'CrisisSupport'} />
      {/* Feedback rides with the two crisis buttons, but stays out of the way:
          not on Crisis Support (nothing competes with help), not on the feedback
          page itself, and not on the younger path, where the page is off limits. */}
      <FeedbackButton hidden={currentPageName === 'CrisisSupport' || currentPageName === 'FeedbackImpact' || isYounger} />
      <LowMoodHelpPrompt hidden={currentPageName === 'CrisisSupport'} />

      {/* Bottom Navigation */}
      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-safe" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
          <div className="max-w-md md:max-w-lg mx-auto">
            <div className="flex items-center gap-1 md:gap-1.5 rounded-3xl px-1.5 py-1.5 md:px-2.5 md:py-2 shadow-2xl border border-primary/20" style={{ background: 'hsl(var(--primary) / 0.08)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
              {items.map((item) => {
                const isActive = currentPageName === item.page;
                const Icon = item.name === 'Shop' ? shopIcon : item.name === 'School' ? schoolIcon : item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path || createPageUrl(item.page)}
                    aria-label={item.name}
                    className="relative flex-1 flex flex-col items-center justify-center min-h-[44px] md:min-h-[50px] py-1 md:py-1.5 rounded-2xl transition-all"
                    onClick={e => { if (e.target instanceof SVGElement) e.target.blur(); }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="navIndicator"
                        className="absolute inset-y-1 inset-x-1.5 rounded-2xl"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
                        transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    <Icon className={`w-5 h-5 md:w-6 md:h-6 relative z-10 pointer-events-none ${
                      isActive ? 'text-white' : 'text-foreground/60'
                    }`} />
                    <span className={`mt-0.5 text-[10px] md:text-xs whitespace-nowrap relative z-10 pointer-events-none font-semibold leading-none ${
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