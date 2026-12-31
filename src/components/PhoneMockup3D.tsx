import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Cast,
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  MessageCircle,
  MoreHorizontal,
  MoreVertical,
  Play,
  Search,
  Send,
  Signal,
  UserPlus,
  Wifi,
} from 'lucide-react';
import type { CategoryKey, PortfolioProject } from '../types/portfolio';
import { assetUrl } from '../config/siteConfig';
import { isFinePointer, isMobileOrTouch } from '../utils/pointer';
import { LiquidGlass } from './LiquidGlass';

interface PhoneMockup3DProps {
  activeService: CategoryKey;
  onSelectService: (category: CategoryKey) => void;
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject, list: PortfolioProject[]) => void;
  externalHoverPaused?: boolean;
  externalInteractionTick?: number;
}

const PHONE_TABS: Array<{ key: CategoryKey; label: string }> = [
  { key: 'social-media', label: 'Social' },
  { key: 'social-branding', label: 'Facebook' },
  { key: 'thumbnails', label: 'YouTube' },
  { key: 'book-covers', label: 'Covers' },
];

const DEFAULT_SOCIAL_ID = 'item_0182';
const PHONE_AUTO_CYCLE_MS = 4000;
const PHONE_MANUAL_PAUSE_MS = 8000;

const STATUS_BAR_BG: Record<CategoryKey, string> = {
  'social-branding': 'bg-[#18191A]',
  thumbnails: 'bg-[#0F0F0F]',
  'social-media': 'bg-[#000000]',
  'book-covers': 'bg-[#090D1C]',
};

const YT_MOCK_META = [
  {
    title: 'المراجعة النهائية — شرح شامل وتدريبات متوقعة للامتحان',
    channel: 'أكاديمية الأوائل التعليمية',
    views: '142K views • 3 days ago',
    duration: '24:18',
  },
  {
    title: 'أقوى ملخص ليالي الامتحان خطوة بخطوة بالحل النموذجي',
    channel: 'أكاديمية الأوائل التعليمية',
    views: '98K views • 1 week ago',
    duration: '18:45',
  },
];

const HARDWARE_BUTTONS = [
  {
    className: '-left-[3px] top-[128px] h-[28px] rounded-l-[2px] sm:top-[152px] sm:h-[34px]',
    background: 'linear-gradient(180deg, #94A3B8 0%, #475569 30%, #1E293B 70%, #64748B 100%)',
    boxShadow: '-1px 0 2px rgba(0,0,0,0.6), inset 1px 0.5px 0 rgba(255,255,255,0.45)',
  },
  {
    className: '-left-[3px] top-[176px] h-[52px] rounded-l-[2px] sm:top-[210px] sm:h-[64px]',
    background: 'linear-gradient(180deg, #CBD5E1 0%, #64748B 26%, #1E293B 68%, #475569 100%)',
    boxShadow: '-1px 0 2px rgba(0,0,0,0.65), inset 1px 0.5px 0 rgba(255,255,255,0.42)',
  },
  {
    className: '-left-[3px] top-[242px] h-[52px] rounded-l-[2px] sm:top-[290px] sm:h-[64px]',
    background: 'linear-gradient(180deg, #94A3B8 0%, #475569 30%, #0F172A 72%, #475569 100%)',
    boxShadow: '-1px 0 2px rgba(0,0,0,0.65), inset 1px 0.5px 0 rgba(255,255,255,0.36)',
  },
  {
    className: '-right-[3px] top-[196px] h-[74px] rounded-r-[2px] sm:top-[234px] sm:h-[92px]',
    background: 'linear-gradient(180deg, #CBD5E1 0%, #64748B 24%, #1E293B 68%, #475569 100%)',
    boxShadow: '1px 0 2px rgba(0,0,0,0.65), inset -1px 0.5px 0 rgba(255,255,255,0.4)',
  },
];

const ANTENNA_BREAKS = [
  'left-0 top-[76px] bg-[#0F172A]/75',
  'right-0 top-[76px] bg-[#0F172A]/75',
  'right-[88px] top-0 bg-[#0F172A]/70',
];

const DESKTOP_SCREEN_TRANSITION = { duration: 0.28, ease: [0.23, 1, 0.32, 1] as const };
const MOBILE_SCREEN_TRANSITION = { duration: 0.22, ease: [0.23, 1, 0.32, 1] as const };
const REDUCED_SCREEN_TRANSITION = { duration: 0.14, ease: 'easeOut' as const };

/* Hoisted static hardware & chrome elements so tab switches never re-allocate static JSX */
const HARDWARE_BUTTONS_JSX = HARDWARE_BUTTONS.map((btn, i) => (
  <div
    key={i}
    aria-hidden="true"
    className={`pointer-events-none absolute w-[3px] ${btn.className}`}
    style={{ background: btn.background, boxShadow: btn.boxShadow }}
  />
));

const TITANIUM_HIGHLIGHT_JSX = (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-[14%] top-0 z-20 h-[1px] rounded-full"
    style={{
      background:
        'linear-gradient(90deg, transparent 0%, rgba(226,232,240,0.58) 28%, rgba(255,255,255,0.9) 50%, rgba(203,213,225,0.55) 72%, transparent 100%)',
    }}
  />
);

const ANTENNA_BREAKS_JSX = ANTENNA_BREAKS.map((pos, i) => (
  <span
    key={i}
    aria-hidden="true"
    className={`pointer-events-none absolute z-20 h-[3px] w-[3px] ${pos}`}
  />
));

const DYNAMIC_ISLAND_JSX = (
  <div
    data-dynamic-island
    className="pointer-events-none absolute left-1/2 top-1/2 flex h-[26px] w-[96px] -translate-x-1/2 -translate-y-1/2 items-center justify-end rounded-full border border-white/[0.06] bg-[#000000] px-2.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
  >
    <span
      aria-hidden="true"
      className="relative flex h-[11px] w-[11px] items-center justify-center rounded-full bg-[#0B0D14] ring-1 ring-white/[0.05] shadow-[inset_0_1px_2px_rgba(0,0,0,0.95)]"
    >
      <span className="relative h-[7px] w-[7px] rounded-full bg-[#030407] shadow-[inset_0_0_2px_rgba(30,41,59,0.55)]">
        <span
          className="absolute left-[1.5px] top-[1.5px] h-[2px] w-[2px] rounded-full opacity-35"
          style={{
            background: 'radial-gradient(circle, #6366F1 0%, #38BDF8 65%, transparent 100%)',
          }}
        />
      </span>
    </span>
  </div>
);

const STATUS_ICONS_JSX = (
  <div className="flex items-center gap-1.5">
    <Signal className="h-3.5 w-3.5" aria-hidden="true" />
    <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
    <span className="font-en-ui inline-flex h-[16px] items-center rounded-[5px] bg-white px-1.5 text-[10px] font-extrabold leading-none text-black">
      94
    </span>
  </div>
);

const GLASS_SHEEN_JSX = (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[260px] opacity-55"
    style={{
      background:
        'linear-gradient(126deg, rgba(255,255,255,0.09) 0%, rgba(224,231,255,0.025) 26%, transparent 52%)',
    }}
  />
);

/* Module-level decoded image cache so repeated prewarm calls are O(1) no-ops */
const warmedImageUrls = new Set<string>();

function prewarmImage(src?: string) {
  if (!src || typeof window === 'undefined' || warmedImageUrls.has(src)) return;
  warmedImageUrls.add(src);
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  if (typeof img.decode === 'function') {
    img.decode().catch(() => {
      /* Ignore decode errors for aborted/offline assets; browser handles fallback */
    });
  }
}

function getPhoneImage(view: PortfolioProject['views']['main'], useThumb: boolean) {
  if (useThumb && view.thumb) {
    return {
      src: view.thumb,
      width: view.thumbWidth || view.width,
      height: view.thumbHeight || view.height,
    };
  }
  return {
    src: view.full || view.thumb,
    width: view.fullWidth || view.thumbWidth || view.width,
    height: view.fullHeight || view.thumbHeight || view.height,
  };
}

function VerifiedCheckBlue({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`inline-block shrink-0 ${className}`}>
      <circle cx="10" cy="10" r="9.2" fill="#0866FF" />
      <path
        d="M6.2 10.2L8.7 12.7L14 7.3"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PhoneMockup3D({
  activeService,
  onSelectService,
  projects,
  onSelectProject,
  externalHoverPaused = false,
  externalInteractionTick = 0,
}: PhoneMockup3DProps) {
  const [socialIdx, setSocialIdx] = useState(0);
  const [bookIdx, setBookIdx] = useState(0);
  const [isMobile, setIsMobile] = useState<boolean>(() => isMobileOrTouch());
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const manualPauseTimerRef = useRef<number | null>(null);
  const activeServiceRef = useRef<CategoryKey>(activeService);
  const onSelectServiceRef = useRef(onSelectService);
  const prefersReduced = useReducedMotion();

  activeServiceRef.current = activeService;
  onSelectServiceRef.current = onSelectService;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const sync = () => setIsMobile(isMobileOrTouch());
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  /* Clear manual pause timer on unmount */
  useEffect(() => {
    return () => {
      if (manualPauseTimerRef.current !== null) {
        window.clearTimeout(manualPauseTimerRef.current);
      }
    };
  }, []);

  const triggerManualPause = useCallback(() => {
    setIsManualPaused(true);
    if (manualPauseTimerRef.current !== null) {
      window.clearTimeout(manualPauseTimerRef.current);
    }
    manualPauseTimerRef.current = window.setTimeout(() => {
      manualPauseTimerRef.current = null;
      setIsManualPaused(false);
    }, PHONE_MANUAL_PAUSE_MS);
  }, []);

  /* Pause auto-cycling when user clicks a service card in ServicesBento */
  useEffect(() => {
    if (externalInteractionTick > 0) {
      triggerManualPause();
    }
  }, [externalInteractionTick, triggerManualPause]);

  /* Track viewport proximity (pre-warming images off-hero) + visibility (pausing auto-cycle off-screen) */
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      setIsInView(true);
      return;
    }

    const prewarmIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          prewarmIo.disconnect();
        }
      },
      { rootMargin: '500px 0px', threshold: 0.01 }
    );
    prewarmIo.observe(el);

    const viewIo = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );
    viewIo.observe(el);

    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      prewarmIo.disconnect();
      viewIo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const { bookList, socialList, fbFeedPoster, thumbList, fbCover, fbProfile } = useMemo(() => {
    const books: PortfolioProject[] = [];
    const socials: PortfolioProject[] = [];
    const thumbs: PortfolioProject[] = [];
    let cover: PortfolioProject | undefined;
    let fallbackBranding: PortfolioProject | undefined;
    let profile: PortfolioProject | undefined;

    for (const p of projects) {
      if (p.category === 'book-covers') books.push(p);
      else if (p.category === 'social-media') socials.push(p);
      else if (p.category === 'thumbnails' && thumbs.length < 2) thumbs.push(p);

      if (p.subtype === 'fb-cover' && !cover) cover = p;
      if (p.category === 'social-branding' && !fallbackBranding) fallbackBranding = p;
      if (p.subtype === 'fb-profile' && !profile) profile = p;
    }

    const primary = socials.find((p) => p.id === DEFAULT_SOCIAL_ID);
    const orderedSocials = primary
      ? [primary, ...socials.filter((p) => p.id !== DEFAULT_SOCIAL_ID)]
      : socials;
    const feedPoster =
      orderedSocials.find((p) => Math.abs(p.aspectRatio - 1) < 0.08) || orderedSocials[0];

    return {
      bookList: books,
      socialList: orderedSocials,
      fbFeedPoster: feedPoster,
      thumbList: thumbs,
      fbCover: cover || fallbackBranding,
      fbProfile: profile,
    };
  }, [projects]);

  const socialLen = Math.max(socialList.length, 1);
  const bookLen = Math.max(bookList.length, 1);
  const safeSocialIdx = socialIdx % socialLen;
  const safeBookIdx = bookIdx % bookLen;
  const activeSocial = socialList[safeSocialIdx];
  const activeBook = bookList[safeBookIdx];
  const avatarSrc = fbProfile ? fbProfile.views.main.thumb : assetUrl('profile.webp');
  const activeTabIndex = Math.max(
    0,
    PHONE_TABS.findIndex((t) => t.key === activeService)
  );

  /* Pre-warm & decode all 4 tabs' active preview images once section nears viewport (never on Hero load) */
  useEffect(() => {
    if (!isNearViewport) return;

    prewarmImage(avatarSrc);
    if (fbCover) prewarmImage(getPhoneImage(fbCover.views.main, isMobile).src);
    if (fbFeedPoster) prewarmImage(getPhoneImage(fbFeedPoster.views.main, isMobile).src);
    for (const thumb of thumbList) {
      prewarmImage(getPhoneImage(thumb.views.main, isMobile).src);
    }
    if (activeSocial) prewarmImage(getPhoneImage(activeSocial.views.main, isMobile).src);
    if (activeBook) prewarmImage(getPhoneImage(activeBook.views.main, isMobile).src);
  }, [isNearViewport, isMobile, avatarSrc, fbCover, fbFeedPoster, thumbList, activeSocial, activeBook]);

  /* Pre-warm adjacent next/prev slides for Social & Covers so inner < / > clicks decode with zero lag */
  useEffect(() => {
    if (!isNearViewport) return;

    if (socialList.length > 1) {
      const nextSocial = socialList[(safeSocialIdx + 1) % socialList.length];
      const prevSocial = socialList[(safeSocialIdx - 1 + socialList.length) % socialList.length];
      prewarmImage(getPhoneImage(nextSocial.views.main, isMobile).src);
      prewarmImage(getPhoneImage(prevSocial.views.main, isMobile).src);
    }
    if (bookList.length > 1) {
      const nextBook = bookList[(safeBookIdx + 1) % bookList.length];
      const prevBook = bookList[(safeBookIdx - 1 + bookList.length) % bookList.length];
      prewarmImage(getPhoneImage(nextBook.views.main, isMobile).src);
      prewarmImage(getPhoneImage(prevBook.views.main, isMobile).src);
    }
  }, [isNearViewport, isMobile, socialList, safeSocialIdx, bookList, safeBookIdx]);

  const isAutoPaused =
    Boolean(prefersReduced) ||
    !isInView ||
    !isTabVisible ||
    isStageHovered ||
    externalHoverPaused ||
    isManualPaused;

  /* Smooth auto-cycling across Social -> Facebook -> YouTube -> Covers -> Social */
  useEffect(() => {
    if (isAutoPaused) return;

    const timer = window.setInterval(() => {
      const currentIdx = PHONE_TABS.findIndex((t) => t.key === activeServiceRef.current);
      const nextTab = PHONE_TABS[(currentIdx + 1) % PHONE_TABS.length];
      startTransition(() => {
        onSelectServiceRef.current(nextTab.key);
      });
    }, PHONE_AUTO_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [isAutoPaused]);

  const handleSelectTab = useCallback(
    (key: CategoryKey) => {
      triggerManualPause();
      onSelectService(key);
    },
    [onSelectService, triggerManualPause]
  );

  const handleTabKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const next = PHONE_TABS[(idx + delta + PHONE_TABS.length) % PHONE_TABS.length];
      handleSelectTab(next.key);
    },
    [handleSelectTab]
  );

  const screenMotion = useMemo(() => {
    if (prefersReduced) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: REDUCED_SCREEN_TRANSITION,
      };
    }
    if (isMobile) {
      return {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0 },
        transition: MOBILE_SCREEN_TRANSITION,
      };
    }
    return {
      initial: { opacity: 0, scale: 0.985 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.985 },
      transition: DESKTOP_SCREEN_TRANSITION,
    };
  }, [isMobile, prefersReduced]);

  const fbCoverImg = fbCover ? getPhoneImage(fbCover.views.main, isMobile) : null;
  const fbFeedImg = fbFeedPoster ? getPhoneImage(fbFeedPoster.views.main, isMobile) : null;
  const socialImg = activeSocial ? getPhoneImage(activeSocial.views.main, isMobile) : null;
  const bookImg = activeBook ? getPhoneImage(activeBook.views.main, isMobile) : null;

  return (
    <div
      ref={stageRef}
      dir="ltr"
      data-phone-stage
      data-phone-active-tab={activeService}
      data-phone-auto-paused={isAutoPaused ? 'true' : 'false'}
      onMouseEnter={() => {
        if (isFinePointer()) setIsStageHovered(true);
      }}
      onMouseLeave={() => {
        if (isFinePointer()) setIsStageHovered(false);
      }}
      className="relative flex w-full flex-col items-center"
    >
      {/* Mobile Seamless Backlight Halo: closest-side radial gradient hits 0% alpha before any box edge (zero blur cost, zero hard circle) */}
      <div
        aria-hidden="true"
        data-phone-mobile-halo
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[440px] md:hidden"
        style={{
          background:
            'radial-gradient(circle closest-side at 50% 45%, rgba(99, 102, 241, 0.24) 0%, rgba(37, 99, 235, 0.14) 35%, transparent 70%)',
        }}
      />

      {/* Desktop Ambient Studio Backlight Halo (100% original Desktop visual parity) */}
      <div
        aria-hidden="true"
        data-phone-desktop-halo
        className="pointer-events-none absolute left-1/2 top-4 z-0 hidden h-[440px] w-[108%] max-w-[720px] -translate-x-1/2 rounded-full opacity-55 blur-[130px] md:block"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(99,102,241,0.36) 0%, rgba(37,99,235,0.28) 42%, rgba(14,165,233,0.12) 68%, transparent 88%)',
        }}
      />

      {/* Frosted-Glass Tab Switcher */}
      <div className="relative z-20 mb-5 flex w-full items-center justify-center sm:mb-6">
        <LiquidGlass
          className={isMobile ? 'w-full max-w-[360px] rounded-full p-1' : 'max-w-full rounded-full p-1'}
          interactiveSheen={false}
        >
          <div
            className={
              isMobile
                ? 'relative grid w-full grid-cols-4 items-center'
                : 'no-scrollbar flex items-center gap-0.5 overflow-x-auto sm:gap-1'
            }
            role="tablist"
            aria-label="عرض تصاميم الموبايل"
          >
            {/* Mobile GPU-composited sliding pill: zero layoutId FLIP / getBoundingClientRect reads */}
            {isMobile ? (
              <span
                aria-hidden="true"
                data-phone-mobile-pill
                className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/4 rounded-full bg-gradient-to-r from-[#2563EB] to-[#6366F1] shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_6px_16px_-6px_rgba(99,102,241,0.72)] transition-transform duration-[240ms] ease-[cubic-bezier(0.23,1,0.32,1)] will-change-transform"
                style={{
                  transform: `translate3d(${activeTabIndex * 100}%, 0, 0)`,
                }}
              />
            ) : null}

            {PHONE_TABS.map((tab, idx) => {
              const active = tab.key === activeService;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  onClick={(e) => {
                    handleSelectTab(tab.key);
                    e.currentTarget.blur();
                  }}
                  className={`press-tactile font-en-ui relative min-h-[44px] shrink-0 touch-manipulation whitespace-nowrap rounded-full py-1.5 text-[12px] font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]/80 sm:min-h-[38px] sm:text-[13px] ${
                    isMobile ? 'px-1.5 text-center' : 'px-3 sm:px-5'
                  } ${active ? 'text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  {!isMobile && active ? (
                    <m.span
                      layoutId="phoneTabActivePill"
                      transition={{ type: 'spring', bounce: 0.12, duration: 0.34 }}
                      className="absolute inset-0 z-0 rounded-full bg-gradient-to-r from-[#2563EB] to-[#6366F1] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_22px_-6px_rgba(99,102,241,0.75)]"
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </LiquidGlass>
      </div>

      {/* Top-Half iPhone 16 Pro Showcase Stage */}
      <div
        className="relative z-10 flex w-full justify-center overflow-clip border-0 bg-transparent pt-2 shadow-none sm:pt-3"
        style={{
          height: 'clamp(470px, 42vw, 600px)',
          maskImage:
            'linear-gradient(to bottom, #000 0%, #000 72%, rgba(0, 0, 0, 0.45) 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, #000 0%, #000 72%, rgba(0, 0, 0, 0.45) 88%, transparent 100%)',
        }}
      >
        <div
          data-iphone-frame
          className="relative mx-auto max-w-[calc(100%-8px)]"
          style={{ minWidth: '300px', width: 'clamp(320px, 28vw, 410px)' }}
        >
          {/* Brushed-Titanium Side Buttons */}
          {HARDWARE_BUTTONS_JSX}

          {/* Precision-Machined Titanium Outer Frame */}
          <div
            className="relative min-h-[820px] rounded-t-[46px] p-[3px] sm:min-h-[920px]"
            style={{
              background:
                'linear-gradient(155deg, #1E222B 0%, #64748B 14%, #CBD5E1 26%, #334155 48%, #64748B 72%, #1E222B 88%, #0F172A 100%)',
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,0.52), inset 0 0 0 1px rgba(255,255,255,0.16), 0 24px 70px rgba(0,0,0,0.88)',
            }}
          >
            {TITANIUM_HIGHLIGHT_JSX}
            {ANTENNA_BREAKS_JSX}

            {/* Jet-Black OLED Inner Bezel */}
            <div className="relative h-full w-full rounded-t-[43px] bg-[#000000] p-[5px]">
              <div
                className="relative flex min-h-[790px] w-full flex-col overflow-hidden rounded-t-[38px] bg-[#000000] text-white sm:min-h-[890px]"
                style={{
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.06)',
                }}
              >
                {/* iOS Status Bar + Dynamic Island */}
                <div
                  data-iphone-statusbar
                  className={`relative z-20 flex shrink-0 items-center justify-between px-6 pt-3 pb-2 text-[13px] font-bold tracking-tight text-white transition-colors duration-250 ${STATUS_BAR_BG[activeService]}`}
                >
                  <span className="font-en-ui tabular-nums">9:41</span>
                  {DYNAMIC_ISLAND_JSX}
                  {STATUS_ICONS_JSX}
                </div>

                {/* Live Native Retina Dark-Mode iOS App Screens (fixed container height => 0 CLS) */}
                <div
                  className="relative flex-1 overflow-hidden"
                  onClick={triggerManualPause}
                >
                  <AnimatePresence initial={false} mode={isMobile ? 'sync' : 'wait'}>
                    {/* TAB 1: FACEBOOK */}
                    {activeService === 'social-branding' ? (
                      <m.div
                        key="retina-facebook"
                        {...screenMotion}
                        dir="rtl"
                        className="absolute inset-0 flex h-full w-full flex-col bg-[#18191A] text-[#E4E6EB]"
                      >
                        <div className="flex h-[36px] shrink-0 items-center justify-between px-4 text-[#E4E6EB] sm:h-[42px] sm:px-5">
                          <ArrowRight className="h-5 w-5" aria-hidden="true" />
                          <Search className="h-5 w-5 text-[#B0B3B8]" aria-hidden="true" />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            triggerManualPause();
                            if (fbCover) onSelectProject(fbCover, projects);
                          }}
                          aria-label="عرض تصميم واجهة الصفحة بالحجم الكامل"
                          className="group relative block w-full shrink-0 touch-manipulation overflow-hidden bg-[#242526]"
                          style={{ aspectRatio: '820 / 312' }}
                        >
                          {fbCoverImg ? (
                            <img
                              src={fbCoverImg.src}
                              alt="Facebook Cover Design"
                              width={fbCoverImg.width}
                              height={fbCoverImg.height}
                              loading="lazy"
                              decoding="async"
                              className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          ) : null}
                        </button>

                        <div className="relative px-3.5 pb-3 sm:px-4">
                          <div className="-mt-[36px] flex items-end justify-between sm:-mt-[42px]">
                            <button
                              type="button"
                              onClick={() => {
                                triggerManualPause();
                                if (fbProfile) onSelectProject(fbProfile, projects);
                              }}
                              aria-label="عرض صورة البروفايل"
                              className="h-[72px] w-[72px] shrink-0 touch-manipulation overflow-hidden rounded-full border-[3.5px] border-[#18191A] bg-[#242526] shadow-lg sm:h-[82px] sm:w-[82px]"
                            >
                              <img
                                src={avatarSrc}
                                alt="Facebook Profile Design"
                                width={82}
                                height={82}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            </button>
                          </div>

                          <div className="mt-2 text-right">
                            <div
                              data-fb-name-row
                              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                            >
                              <span className="font-ar-display whitespace-nowrap text-[18.5px] leading-none text-white sm:text-[21px]">
                                أوائل أبو إسماعيل
                              </span>
                              <VerifiedCheckBlue className="h-4 w-4 shrink-0" />
                            </div>
                            <div className="font-ar-body mt-1 whitespace-nowrap text-[11.5px] text-[#B0B3B8] sm:text-[12.5px]">
                              <span className="font-bold text-white">14.5 ألف</span> متابع · تعليم
                            </div>
                          </div>

                          <div
                            data-fb-actions
                            className="mt-2.5 flex flex-nowrap items-center gap-1.5 sm:gap-2"
                          >
                            <div className="flex h-[34px] flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[#0866FF] px-2 font-ar-body text-[12px] font-bold text-white sm:h-[36px] sm:text-[13px]">
                              <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>متابعة</span>
                            </div>
                            <div className="flex h-[34px] flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[#3A3B3C] px-2 font-ar-body text-[12px] font-bold text-[#E4E6EB] sm:h-[36px] sm:text-[13px]">
                              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>مراسلة</span>
                            </div>
                            <div className="flex h-[34px] w-[36px] shrink-0 items-center justify-center rounded-[8px] bg-[#3A3B3C] text-[#E4E6EB] sm:h-[36px] sm:w-[40px]">
                              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-4 border-t border-white/10 px-3.5 text-[12px] font-bold sm:gap-5 sm:px-4 sm:text-[13px]">
                          <span className="font-ar-body whitespace-nowrap border-b-[2.5px] border-[#2D88FF] py-2 text-[#2D88FF]">
                            المنشورات
                          </span>
                          <span className="font-ar-body whitespace-nowrap py-2 text-[#B0B3B8]">حول</span>
                          <span className="font-ar-body whitespace-nowrap py-2 text-[#B0B3B8]">الصور</span>
                        </div>
                        <div className="h-[7px] w-full shrink-0 bg-[#0E0F10]" />

                        <div className="flex flex-1 flex-col bg-[#242526]">
                          <div className="flex items-center justify-between px-4 py-2.5 sm:px-5">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={avatarSrc}
                                alt=""
                                width={36}
                                height={36}
                                loading="lazy"
                                decoding="async"
                                className="h-8 w-8 rounded-full object-cover sm:h-9 sm:w-9"
                              />
                              <div className="leading-tight">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-ar-body text-[13px] font-bold text-white sm:text-[14px]">
                                    أوائل أبو إسماعيل
                                  </span>
                                  <VerifiedCheckBlue className="h-3.5 w-3.5" />
                                </div>
                                <div className="font-ar-body flex items-center gap-1 text-[11px] text-[#B0B3B8]">
                                  <span>منذ ساعتين</span>
                                  <span>·</span>
                                  <Globe className="h-3 w-3" aria-hidden="true" />
                                </div>
                              </div>
                            </div>
                            <MoreHorizontal className="h-4 w-4 text-[#B0B3B8]" aria-hidden="true" />
                          </div>

                          {fbFeedPoster && fbFeedImg ? (
                            <button
                              type="button"
                              onClick={() => {
                                triggerManualPause();
                                onSelectProject(fbFeedPoster, socialList);
                              }}
                              aria-label="عرض المنشور بالحجم الكامل"
                              className="block w-full touch-manipulation overflow-hidden bg-[#18191A]"
                            >
                              <img
                                src={fbFeedImg.src}
                                alt="Facebook Feed Post Design"
                                width={fbFeedImg.width}
                                height={fbFeedImg.height}
                                loading="lazy"
                                decoding="async"
                                className="block h-auto w-full object-cover"
                              />
                            </button>
                          ) : null}
                        </div>
                      </m.div>
                    ) : null}

                    {/* TAB 2: INSTAGRAM POST */}
                    {activeService === 'social-media' && activeSocial && socialImg ? (
                      <m.div
                        key={`retina-social-${activeSocial.id}`}
                        {...screenMotion}
                        className="absolute inset-0 flex h-full w-full flex-col bg-[#000000] text-white"
                      >
                        <div className="flex shrink-0 items-center justify-between px-4 py-2.5 sm:px-5 sm:py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="rounded-full bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] p-[2px]">
                              <img
                                src={assetUrl('profile.webp')}
                                alt=""
                                width={36}
                                height={36}
                                loading="lazy"
                                decoding="async"
                                className="h-8 w-8 rounded-full border-2 border-black object-cover sm:h-9 sm:w-9"
                              />
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-en-ui text-[13.5px] font-bold text-white sm:text-[15px]">
                                _fabiomichael
                              </span>
                              <VerifiedCheckBlue className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </div>
                          </div>
                          <MoreHorizontal className="h-5 w-5 text-white/85" aria-hidden="true" />
                        </div>

                        <div className="group relative w-full shrink-0 overflow-hidden bg-[#000000]">
                          <button
                            type="button"
                            onClick={() => {
                              triggerManualPause();
                              onSelectProject(activeSocial, socialList);
                            }}
                            aria-label="عرض تصميم السوشيال ميديا بالحجم الكامل"
                            className="block w-full touch-manipulation"
                          >
                            <img
                              src={socialImg.src}
                              alt="ضربة البداية — Social Media Design"
                              width={socialImg.width}
                              height={socialImg.height}
                              loading="lazy"
                              decoding="async"
                              className="block h-auto w-full"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerManualPause();
                              setSocialIdx((i) => (i - 1 + socialList.length) % socialList.length);
                            }}
                            aria-label="التصميم السابق"
                            className="press-tactile absolute left-2 top-1/2 flex h-[44px] w-[44px] -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-white/18 bg-black/75 text-white opacity-90 transition-opacity duration-200 hover:bg-black/85 md:left-3 md:h-9 md:w-9 md:bg-black/65 md:backdrop-blur-md md:opacity-0 md:group-hover:opacity-100"
                          >
                            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerManualPause();
                              setSocialIdx((i) => (i + 1) % socialList.length);
                            }}
                            aria-label="التصميم التالي"
                            className="press-tactile absolute right-2 top-1/2 flex h-[44px] w-[44px] -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-white/18 bg-black/75 text-white opacity-90 transition-opacity duration-200 hover:bg-black/85 md:right-3 md:h-9 md:w-9 md:bg-black/65 md:backdrop-blur-md md:opacity-0 md:group-hover:opacity-100"
                          >
                            <ChevronRight className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="px-4 pt-3 sm:px-5 sm:pt-3.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-white">
                              <Heart className="h-6 w-6 fill-[#FF3040] text-[#FF3040]" aria-hidden="true" />
                              <MessageCircle className="h-6 w-6" aria-hidden="true" />
                              <Send className="h-[22px] w-[22px]" aria-hidden="true" />
                            </div>
                            <Bookmark className="h-6 w-6 text-white" aria-hidden="true" />
                          </div>
                          <div dir="rtl" className="mt-2 text-right">
                            <div className="font-ar-body text-[13.5px] font-bold text-white sm:text-[14.5px]">
                              842 إعجاب
                            </div>
                          </div>
                        </div>
                      </m.div>
                    ) : null}

                    {/* TAB 3: YOUTUBE */}
                    {activeService === 'thumbnails' ? (
                      <m.div
                        key="retina-youtube"
                        {...screenMotion}
                        className="absolute inset-0 flex h-full w-full flex-col bg-[#0F0F0F] text-white"
                      >
                        <div className="flex shrink-0 items-center justify-between px-4 py-2.5 sm:px-5 sm:py-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-[22px] w-[32px] items-center justify-center rounded-[6px] bg-[#FF0000] text-white">
                              <Play className="h-3 w-3 fill-white" aria-hidden="true" />
                            </span>
                            <span className="font-en-display text-[18px] font-bold tracking-tight text-white sm:text-[20px]">
                              YouTube
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-white/90">
                            <Cast className="h-5 w-5" aria-hidden="true" />
                            <span className="relative">
                              <Bell className="h-5 w-5" aria-hidden="true" />
                              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#FF0000]" />
                            </span>
                            <Search className="h-5 w-5" aria-hidden="true" />
                          </div>
                        </div>

                        <div
                          dir="rtl"
                          className="flex shrink-0 items-center gap-2 overflow-hidden px-4 pb-3 text-[12px] sm:px-5 sm:text-[13px]"
                        >
                          <span className="font-ar-body shrink-0 rounded-[9px] bg-white px-3.5 py-1.5 font-bold text-[#0F0F0F]">
                            الكل
                          </span>
                          <span className="font-ar-body shrink-0 rounded-[9px] bg-[#272727] px-3.5 py-1.5 font-medium text-white">
                            مراجعات نهائية
                          </span>
                          <span className="font-ar-body shrink-0 rounded-[9px] bg-[#272727] px-3.5 py-1.5 font-medium text-white">
                            ليالي الامتحان
                          </span>
                        </div>

                        <div className="flex flex-col gap-5">
                          {thumbList.map((thumb, idx) => {
                            const meta = YT_MOCK_META[idx] || YT_MOCK_META[0];
                            const thumbImg = getPhoneImage(thumb.views.main, isMobile);
                            return (
                              <button
                                key={thumb.id}
                                type="button"
                                onClick={() => {
                                  triggerManualPause();
                                  onSelectProject(thumb, thumbList);
                                }}
                                className="group flex w-full touch-manipulation flex-col text-right"
                              >
                                <div className="relative aspect-video w-full overflow-hidden bg-[#1A1A1A]">
                                  <img
                                    src={thumbImg.src}
                                    alt={`YouTube Thumbnail ${idx + 1}`}
                                    width={thumbImg.width}
                                    height={thumbImg.height}
                                    loading="lazy"
                                    decoding="async"
                                    className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                  />
                                  <span className="font-en-ui tabular-nums absolute bottom-2 right-2.5 rounded-[5px] bg-black/85 px-2 py-0.5 text-[11px] font-bold text-white sm:text-[12px]">
                                    {meta.duration}
                                  </span>
                                </div>

                                <div dir="rtl" className="flex items-start gap-3 px-4 pt-3 sm:px-5">
                                  <img
                                    src={avatarSrc}
                                    alt=""
                                    width={40}
                                    height={40}
                                    loading="lazy"
                                    decoding="async"
                                    className="mt-0.5 h-9 w-9 shrink-0 rounded-full object-cover sm:h-10 sm:w-10"
                                  />
                                  <div className="min-w-0 flex-1 text-right">
                                    <div className="font-ar-body line-clamp-2 text-[14px] font-semibold leading-[1.45] text-white sm:text-[15.5px]">
                                      {meta.title}
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#AAAAAA] sm:text-[12.5px]">
                                      <span className="font-ar-body">{meta.channel}</span>
                                      <span>•</span>
                                      <span dir="ltr" className="font-en-ui">
                                        {meta.views}
                                      </span>
                                    </div>
                                  </div>
                                  <MoreVertical className="mt-1 h-4 w-4 shrink-0 text-[#AAAAAA]" aria-hidden="true" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </m.div>
                    ) : null}

                    {/* TAB 4: BOOK COVERS */}
                    {activeService === 'book-covers' && activeBook && bookImg ? (
                      <m.div
                        key={`retina-covers-${activeBook.id}`}
                        {...screenMotion}
                        className="absolute inset-0 flex h-full w-full flex-col bg-gradient-to-b from-[#090D1C] via-[#060914] to-[#04050A] px-5 pt-3 sm:px-7 sm:pt-4"
                      >
                        <div className="mb-3 flex items-center justify-between gap-1">
                          <span className="font-en-ui whitespace-nowrap rounded-full border border-indigo-300/30 bg-white/[0.09] px-2 py-1 text-[9.5px] font-bold tracking-wider text-indigo-100 md:bg-white/[0.07] md:backdrop-blur-md lg:px-2.5 lg:text-[10.5px]">
                            CMYK • 300
                          </span>

                          <div className="flex shrink-0 items-center gap-1">
                            <span className="font-en-ui tabular-nums whitespace-nowrap text-[10.5px] font-bold text-slate-400">
                              {String((bookIdx % bookList.length) + 1).padStart(2, '0')}/
                              {String(bookList.length).padStart(2, '0')}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerManualPause();
                                setBookIdx((i) => (i - 1 + bookList.length) % bookList.length);
                              }}
                              aria-label="الغلاف السابق"
                              className="press-tactile flex h-[44px] w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-white transition-colors hover:bg-white/20 lg:h-8 lg:w-8"
                            >
                              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerManualPause();
                                setBookIdx((i) => (i + 1) % bookList.length);
                              }}
                              aria-label="الغلاف التالي"
                              className="press-tactile flex h-[44px] w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-white transition-colors hover:bg-white/20 lg:h-8 lg:w-8"
                            >
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            triggerManualPause();
                            onSelectProject(activeBook, bookList);
                          }}
                          aria-label="افتح غلاف الكتاب بالحجم الكامل"
                          className="group relative flex w-full touch-manipulation justify-center"
                        >
                          <img
                            src={bookImg.src}
                            alt="Book Cover Print Design"
                            width={bookImg.width}
                            height={bookImg.height}
                            loading="lazy"
                            decoding="async"
                            className="block max-h-[290px] w-auto max-w-full rounded-[14px] border border-white/15 object-contain shadow-[0_28px_60px_rgba(0,0,0,0.9)] transition-transform duration-300 group-hover:scale-[1.015] lg:max-h-[340px]"
                          />
                        </button>
                      </m.div>
                    ) : null}
                  </AnimatePresence>
                </div>

                {/* Upper Corner Diagonal Glass Sheen */}
                {GLASS_SHEEN_JSX}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
