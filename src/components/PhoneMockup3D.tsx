import { useMemo, useState } from 'react';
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
import { LiquidGlass } from './LiquidGlass';

interface PhoneMockup3DProps {
  activeService: CategoryKey;
  onSelectService: (category: CategoryKey) => void;
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject, list: PortfolioProject[]) => void;
}

const PHONE_TABS: Array<{ key: CategoryKey; label: string }> = [
  { key: 'social-media', label: 'Social' },
  { key: 'social-branding', label: 'Facebook' },
  { key: 'thumbnails', label: 'YouTube' },
  { key: 'book-covers', label: 'Covers' },
];

const DEFAULT_SOCIAL_ID = 'item_0182';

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

const SCREEN_TRANSITION = { duration: 0.3, ease: [0.23, 1, 0.32, 1] as const };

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
}: PhoneMockup3DProps) {
  const [socialIdx, setSocialIdx] = useState(0);
  const [bookIdx, setBookIdx] = useState(0);
  const prefersReduced = useReducedMotion();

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

  const activeSocial = socialList[socialIdx % Math.max(socialList.length, 1)];
  const activeBook = bookList[bookIdx % Math.max(bookList.length, 1)];
  const avatarSrc = fbProfile ? fbProfile.views.main.thumb : assetUrl('profile.webp');
  const screenMotion = {
    initial: prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 },
    animate: { opacity: 1, scale: 1 },
    exit: prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 },
    transition: SCREEN_TRANSITION,
  };

  return (
    <div dir="ltr" className="relative flex w-full flex-col items-center">
      {/* Ambient Studio Backlight Halo (pure soft radial gradient on mobile, blur-[130px] on md+) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-4 z-0 h-[440px] w-[108%] max-w-[720px] -translate-x-1/2 rounded-full opacity-55 md:blur-[130px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(99,102,241,0.36) 0%, rgba(37,99,235,0.28) 42%, rgba(14,165,233,0.12) 68%, transparent 88%)',
        }}
      />

      {/* Frosted-Glass Tab Switcher */}
      <div className="relative z-20 mb-5 flex w-full items-center justify-center sm:mb-6">
        <LiquidGlass className="max-w-full rounded-full p-1" interactiveSheen={false}>
          <div
            className="no-scrollbar flex items-center gap-0.5 overflow-x-auto sm:gap-1"
            role="tablist"
            aria-label="عرض تصاميم الموبايل"
          >
            {PHONE_TABS.map((tab) => {
              const active = tab.key === activeService;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    onSelectService(tab.key);
                    e.currentTarget.blur();
                  }}
                  className={`press-tactile font-en-ui relative min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-bold outline-none transition-colors focus:outline-none focus-visible:outline-none sm:min-h-[38px] sm:px-5 sm:text-[13px] ${
                    active ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="phoneTabActivePill"
                      transition={{ type: 'spring', bounce: 0.12, duration: 0.34 }}
                      className="absolute inset-0 z-0 rounded-full bg-gradient-to-r from-[#2563EB] to-[#6366F1] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_22px_-6px_rgba(99,102,241,0.75)]"
                    />
                  )}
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
          {HARDWARE_BUTTONS.map((btn, i) => (
            <div
              key={i}
              aria-hidden="true"
              className={`pointer-events-none absolute w-[3px] ${btn.className}`}
              style={{ background: btn.background, boxShadow: btn.boxShadow }}
            />
          ))}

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
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[14%] top-0 z-20 h-[1px] rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(226,232,240,0.58) 28%, rgba(255,255,255,0.9) 50%, rgba(203,213,225,0.55) 72%, transparent 100%)',
              }}
            />

            {ANTENNA_BREAKS.map((pos, i) => (
              <span
                key={i}
                aria-hidden="true"
                className={`pointer-events-none absolute z-20 h-[3px] w-[3px] ${pos}`}
              />
            ))}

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
                  className={`relative z-20 flex shrink-0 items-center justify-between px-6 pt-3 pb-2 text-[13px] font-bold tracking-tight text-white transition-colors duration-300 ${STATUS_BAR_BG[activeService]}`}
                >
                  <span className="font-en-ui tabular-nums">9:41</span>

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
                            background:
                              'radial-gradient(circle, #6366F1 0%, #38BDF8 65%, transparent 100%)',
                          }}
                        />
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Signal className="h-3.5 w-3.5" />
                    <Wifi className="h-3.5 w-3.5" />
                    <span className="font-en-ui inline-flex h-[16px] items-center rounded-[5px] bg-white px-1.5 text-[10px] font-extrabold leading-none text-black">
                      94
                    </span>
                  </div>
                </div>

                {/* Live Native Retina Dark-Mode iOS App Screens */}
                <div className="relative flex-1 overflow-hidden">
                  <AnimatePresence mode="wait">
                    {/* TAB 1: FACEBOOK */}
                    {activeService === 'social-branding' && (
                      <m.div
                        key="retina-facebook"
                        {...screenMotion}
                        dir="rtl"
                        className="flex h-full flex-col bg-[#18191A] text-[#E4E6EB]"
                      >
                        <div className="flex h-[36px] shrink-0 items-center justify-between px-4 text-[#E4E6EB] sm:h-[42px] sm:px-5">
                          <ArrowRight className="h-5 w-5" />
                          <Search className="h-5 w-5 text-[#B0B3B8]" />
                        </div>

                        <button
                          type="button"
                          onClick={() => fbCover && onSelectProject(fbCover, projects)}
                          aria-label="عرض تصميم واجهة الصفحة بالحجم الكامل"
                          className="group relative block w-full shrink-0 overflow-hidden bg-[#242526]"
                          style={{ aspectRatio: '820 / 312' }}
                        >
                          {fbCover && (
                            <img
                              src={fbCover.views.main.full || fbCover.views.main.thumb}
                              alt="Facebook Cover Design"
                              width={fbCover.views.main.fullWidth || fbCover.views.main.thumbWidth}
                              height={fbCover.views.main.fullHeight || fbCover.views.main.thumbHeight}
                              loading="lazy"
                              decoding="async"
                              className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          )}
                        </button>

                        <div className="relative px-3.5 pb-3 sm:px-4">
                          <div className="-mt-[36px] flex items-end justify-between sm:-mt-[42px]">
                            <button
                              type="button"
                              onClick={() => fbProfile && onSelectProject(fbProfile, projects)}
                              aria-label="عرض صورة البروفايل"
                              className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full border-[3.5px] border-[#18191A] bg-[#242526] shadow-lg sm:h-[82px] sm:w-[82px]"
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
                              <UserPlus className="h-3.5 w-3.5 shrink-0" />
                              <span>متابعة</span>
                            </div>
                            <div className="flex h-[34px] flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[#3A3B3C] px-2 font-ar-body text-[12px] font-bold text-[#E4E6EB] sm:h-[36px] sm:text-[13px]">
                              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>مراسلة</span>
                            </div>
                            <div className="flex h-[34px] w-[36px] shrink-0 items-center justify-center rounded-[8px] bg-[#3A3B3C] text-[#E4E6EB] sm:h-[36px] sm:w-[40px]">
                              <MoreHorizontal className="h-4 w-4" />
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
                                  <Globe className="h-3 w-3" />
                                </div>
                              </div>
                            </div>
                            <MoreHorizontal className="h-4 w-4 text-[#B0B3B8]" />
                          </div>

                          {fbFeedPoster && (
                            <button
                              type="button"
                              onClick={() => onSelectProject(fbFeedPoster, socialList)}
                              aria-label="عرض المنشور بالحجم الكامل"
                              className="block w-full overflow-hidden bg-[#18191A]"
                            >
                              <img
                                src={fbFeedPoster.views.main.full || fbFeedPoster.views.main.thumb}
                                alt="Facebook Feed Post Design"
                                width={fbFeedPoster.views.main.fullWidth || fbFeedPoster.views.main.thumbWidth}
                                height={fbFeedPoster.views.main.fullHeight || fbFeedPoster.views.main.thumbHeight}
                                loading="lazy"
                                decoding="async"
                                className="block h-auto w-full object-cover"
                              />
                            </button>
                          )}
                        </div>
                      </m.div>
                    )}

                    {/* TAB 2: INSTAGRAM POST */}
                    {activeService === 'social-media' && activeSocial && (
                      <m.div
                        key={`retina-social-${activeSocial.id}`}
                        {...screenMotion}
                        className="flex h-full flex-col bg-[#000000] text-white"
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
                          <MoreHorizontal className="h-5 w-5 text-white/85" />
                        </div>

                        <div className="group relative w-full shrink-0 overflow-hidden bg-[#000000]">
                          <button
                            type="button"
                            onClick={() => onSelectProject(activeSocial, socialList)}
                            aria-label="عرض تصميم السوشيال ميديا بالحجم الكامل"
                            className="block w-full"
                          >
                            <img
                              src={activeSocial.views.main.full || activeSocial.views.main.thumb}
                              alt="ضربة البداية — Social Media Design"
                              width={activeSocial.views.main.fullWidth || activeSocial.views.main.thumbWidth}
                              height={activeSocial.views.main.fullHeight || activeSocial.views.main.thumbHeight}
                              loading="lazy"
                              decoding="async"
                              className="block h-auto w-full"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSocialIdx((i) => (i - 1 + socialList.length) % socialList.length);
                            }}
                            aria-label="التصميم السابق"
                            className="absolute left-2 top-1/2 flex h-[44px] w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/75 text-white opacity-90 transition-opacity duration-200 hover:bg-black/85 md:left-3 md:h-9 md:w-9 md:bg-black/65 md:backdrop-blur-md md:opacity-0 md:group-hover:opacity-100"
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSocialIdx((i) => (i + 1) % socialList.length);
                            }}
                            aria-label="التصميم التالي"
                            className="absolute right-2 top-1/2 flex h-[44px] w-[44px] -translate-y-1/2 items-center justify-center rounded-full border border-white/18 bg-black/75 text-white opacity-90 transition-opacity duration-200 hover:bg-black/85 md:right-3 md:h-9 md:w-9 md:bg-black/65 md:backdrop-blur-md md:opacity-0 md:group-hover:opacity-100"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </div>

                        <div className="px-4 pt-3 sm:px-5 sm:pt-3.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-white">
                              <Heart className="h-6 w-6 fill-[#FF3040] text-[#FF3040]" />
                              <MessageCircle className="h-6 w-6" />
                              <Send className="h-[22px] w-[22px]" />
                            </div>
                            <Bookmark className="h-6 w-6 text-white" />
                          </div>
                          <div dir="rtl" className="mt-2 text-right">
                            <div className="font-ar-body text-[13.5px] font-bold text-white sm:text-[14.5px]">
                              842 إعجاب
                            </div>
                          </div>
                        </div>
                      </m.div>
                    )}

                    {/* TAB 3: YOUTUBE */}
                    {activeService === 'thumbnails' && (
                      <m.div
                        key="retina-youtube"
                        {...screenMotion}
                        className="flex h-full flex-col bg-[#0F0F0F] text-white"
                      >
                        <div className="flex shrink-0 items-center justify-between px-4 py-2.5 sm:px-5 sm:py-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-[22px] w-[32px] items-center justify-center rounded-[6px] bg-[#FF0000] text-white">
                              <Play className="h-3 w-3 fill-white" />
                            </span>
                            <span className="font-en-display text-[18px] font-bold tracking-tight text-white sm:text-[20px]">
                              YouTube
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-white/90">
                            <Cast className="h-5 w-5" />
                            <span className="relative">
                              <Bell className="h-5 w-5" />
                              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#FF0000]" />
                            </span>
                            <Search className="h-5 w-5" />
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
                            return (
                              <button
                                key={thumb.id}
                                type="button"
                                onClick={() => onSelectProject(thumb, thumbList)}
                                className="group flex w-full flex-col text-right"
                              >
                                <div className="relative aspect-video w-full overflow-hidden bg-[#1A1A1A]">
                                  <img
                                    src={thumb.views.main.full || thumb.views.main.thumb}
                                    alt={`YouTube Thumbnail ${idx + 1}`}
                                    width={thumb.views.main.fullWidth || thumb.views.main.thumbWidth}
                                    height={thumb.views.main.fullHeight || thumb.views.main.thumbHeight}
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
                                  <MoreVertical className="mt-1 h-4 w-4 shrink-0 text-[#AAAAAA]" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </m.div>
                    )}

                    {/* TAB 4: BOOK COVERS */}
                    {activeService === 'book-covers' && activeBook && (
                      <m.div
                        key={`retina-covers-${activeBook.id}`}
                        {...screenMotion}
                        className="flex h-full flex-col bg-gradient-to-b from-[#090D1C] via-[#060914] to-[#04050A] px-5 pt-3 sm:px-7 sm:pt-4"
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
                              onClick={() => setBookIdx((i) => (i - 1 + bookList.length) % bookList.length)}
                              aria-label="الغلاف السابق"
                              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-white transition-colors hover:bg-white/20 lg:h-8 lg:w-8"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setBookIdx((i) => (i + 1) % bookList.length)}
                              aria-label="الغلاف التالي"
                              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-white transition-colors hover:bg-white/20 lg:h-8 lg:w-8"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProject(activeBook, bookList)}
                          aria-label="افتح غلاف الكتاب بالحجم الكامل"
                          className="group relative flex w-full justify-center"
                        >
                          <img
                            src={activeBook.views.main.full || activeBook.views.main.thumb}
                            alt="Book Cover Print Design"
                            width={activeBook.views.main.fullWidth || activeBook.views.main.thumbWidth}
                            height={activeBook.views.main.fullHeight || activeBook.views.main.thumbHeight}
                            loading="lazy"
                            decoding="async"
                            className="block max-h-[290px] w-auto max-w-full rounded-[14px] border border-white/15 object-contain shadow-[0_28px_60px_rgba(0,0,0,0.9)] transition-transform duration-300 group-hover:scale-[1.015] lg:max-h-[340px]"
                          />
                        </button>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Upper Corner Diagonal Glass Sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[260px] opacity-55"
                  style={{
                    background:
                      'linear-gradient(126deg, rgba(255,255,255,0.09) 0%, rgba(224,231,255,0.025) 26%, transparent 52%)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
