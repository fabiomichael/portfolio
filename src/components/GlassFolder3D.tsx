import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  m,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowDownLeft } from 'lucide-react';
import type { CategoryKey, PortfolioProject } from '../types/portfolio';
import { isFinePointer, isMobileOrTouch } from '../utils/pointer';
import { LiquidGlass } from './LiquidGlass';
import { FlutedGlassBackdrop } from './FlutedGlassBackdrop';
import { DisplayReveal, HandDrawnStroke, RollText } from './KineticType';
import {
  FOLDER_BACK_PLATE_SVG,
  FOLDER_CROSSHAIR_SVG,
  FOLDER_CURSOR_ARROW_SVG,
  FOLDER_FRONT_BEVEL_SVG,
  FOLDER_FRONT_CLIP_SVG,
} from './GlassFolderArtwork';

gsap.registerPlugin(ScrollTrigger);

const CURATED_VAULT_IDS: Record<CategoryKey, [string, string, string]> = {
  'book-covers': ['pair_001', 'pair_002', 'pair_004'],
  'social-media': ['item_0182', 'item_0389', 'item_0049'],
  thumbnails: ['item_0391', 'item_0649', 'item_0621'],
  'social-branding': ['item_0092', 'item_0344', 'item_0093'],
};

interface GlassFolder3DProps {
  projects: PortfolioProject[];
  onJumpToCategory: (category: CategoryKey) => void;
  onSelectProject: (project: PortfolioProject, list: PortfolioProject[]) => void;
}

const VAULT_CATEGORIES: Array<{
  key: CategoryKey;
  num: string;
  labelEn: string;
  mobileLabelEn: string;
  labelAr: string;
}> = [
  { key: 'social-media', num: '01', labelEn: 'Social Media', mobileLabelEn: 'Social', labelAr: 'بوستات وإعلانات' },
  { key: 'book-covers', num: '02', labelEn: 'Book Covers', mobileLabelEn: 'Covers', labelAr: 'أغلفة مذكرات وكتب' },
  { key: 'thumbnails', num: '03', labelEn: 'YouTube Thumbnails', mobileLabelEn: 'Thumbnails', labelAr: 'ثامبنيلز يوتيوب' },
  { key: 'social-branding', num: '04', labelEn: 'Facebook Branding', mobileLabelEn: 'Branding', labelAr: 'هوية بصرية' },
];

const FOLDER_AUTO_CYCLE_MS = 3500;
const FOLDER_MANUAL_PAUSE_MS = 7000;

function getFanCardLayout(idx: number, isWideCard: boolean, isMobileVw: boolean) {
  const isCenter = idx === 0;
  const isLeft = idx === 1;
  const zClass = isCenter ? 'z-30' : isLeft ? 'z-20' : 'z-10';

  if (isCenter) {
    return {
      zClass,
      restX: '-50%',
      openX: '-50%',
      restRotate: 0,
      openRotate: 0,
      restY: 0,
      openY: -16,
      sizeClass: isWideCard ? 'top-[18%] w-[68%]' : 'top-[3%] h-[60%]',
    };
  }

  let restX: string;
  let openX: string;
  if (isWideCard) {
    restX = isLeft ? '-74%' : '-26%';
    openX = isLeft ? '-78%' : '-22%';
  } else if (isMobileVw) {
    restX = isLeft ? '-86%' : '-14%';
    openX = isLeft ? '-92%' : '-8%';
  } else {
    restX = isLeft ? '-96%' : '-4%';
    openX = isLeft ? '-104%' : '4%';
  }

  return {
    zClass,
    restX,
    openX,
    restRotate: isLeft ? -8 : 8,
    openRotate: isLeft ? -11 : 11,
    restY: 10,
    openY: -4,
    sizeClass: isWideCard ? 'top-[22%] w-[62%]' : 'top-[8%] h-[56%]',
  };
}

export function GlassFolder3D({
  projects,
  onJumpToCategory,
  onSelectProject,
}: GlassFolder3DProps) {
  const [activeCat, setActiveCat] = useState<CategoryKey>('social-media');
  const [isHovered, setIsHovered] = useState(false);
  const [isPillsHovered, setIsPillsHovered] = useState(false);
  const [isManualCyclePaused, setIsManualCyclePaused] = useState(false);
  const [scrollOpen, setScrollOpen] = useState(false);
  const [isAmbientRunning, setIsAmbientRunning] = useState(false);
  const [isSectionActive, setIsSectionActive] = useState(false);
  const [isMobileVw, setIsMobileVw] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileVw(e.matches);
    setIsMobileVw(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frontSheenRef = useRef<HTMLDivElement>(null);
  const manualPauseTimerRef = useRef<number>(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => () => window.clearTimeout(manualPauseTimerRef.current), []);

  // Pause mobile 3D ambient animation & auto-cycling when off-screen or tab is hidden
  useEffect(() => {
    const stageEl = stageRef.current;
    const secEl = sectionRef.current;
    if (!stageEl || !secEl) return;

    let stageInView = false;
    let sectionInView = false;

    const syncState = () => {
      const visibleTab = !document.hidden;
      setIsAmbientRunning(!prefersReduced && stageInView && visibleTab);
      setIsSectionActive(!prefersReduced && sectionInView && visibleTab);
    };

    const stageObserver = new IntersectionObserver(
      (entries) => {
        stageInView = entries[0]?.isIntersecting ?? false;
        syncState();
      },
      { threshold: 0.05 }
    );
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        sectionInView = entries[0]?.isIntersecting ?? false;
        syncState();
      },
      { threshold: 0.15 }
    );

    stageObserver.observe(stageEl);
    sectionObserver.observe(secEl);
    document.addEventListener('visibilitychange', syncState);

    return () => {
      stageObserver.disconnect();
      sectionObserver.disconnect();
      document.removeEventListener('visibilitychange', syncState);
    };
  }, [prefersReduced]);

  // Smooth auto-cycling through all 4 categories (Social -> Covers -> Thumbnails -> Branding)
  useEffect(() => {
    if (
      prefersReduced ||
      !isSectionActive ||
      isHovered ||
      isPillsHovered ||
      isManualCyclePaused
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setActiveCat((prev) => {
        const idx = VAULT_CATEGORIES.findIndex((c) => c.key === prev);
        return VAULT_CATEGORIES[(idx + 1) % VAULT_CATEGORIES.length].key;
      });
    }, FOLDER_AUTO_CYCLE_MS);

    return () => window.clearInterval(id);
  }, [prefersReduced, isSectionActive, isHovered, isPillsHovered, isManualCyclePaused]);

  const handleSelectCategory = (key: CategoryKey) => {
    setActiveCat(key);
    setIsManualCyclePaused(true);
    window.clearTimeout(manualPauseTimerRef.current);
    manualPauseTimerRef.current = window.setTimeout(() => {
      setIsManualCyclePaused(false);
    }, FOLDER_MANUAL_PAUSE_MS);
  };

  const categoryProjects = useMemo(
    () => projects.filter((p) => p.category === activeCat),
    [projects, activeCat]
  );

  const activeArtworks = useMemo(() => {
    const preferred = CURATED_VAULT_IDS[activeCat] || [];
    const picked: PortfolioProject[] = [];
    for (const id of preferred) {
      const match = categoryProjects.find((p) => p.id === id);
      if (match) picked.push(match);
    }
    if (picked.length < 3) {
      for (const item of categoryProjects) {
        if (!picked.some((p) => p.id === item.id)) picked.push(item);
        if (picked.length >= 3) break;
      }
    }
    return picked.slice(0, 3);
  }, [categoryProjects, activeCat]);

  const currentCatMeta =
    VAULT_CATEGORIES.find((c) => c.key === activeCat) || VAULT_CATEGORIES[0];

  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const smoothX = useSpring(ptrX, { stiffness: 130, damping: 20, mass: 0.55 });
  const smoothY = useSpring(ptrY, { stiffness: 130, damping: 20, mass: 0.55 });

  const rigRotY = useTransform(smoothX, [-1, 1], [-10, 10]);
  const rigRotX = useTransform(smoothY, [-1, 1], [7, -7]);
  const cursorFloatX = useTransform(smoothX, [-1, 1], [-7, 9]);
  const cursorFloatY = useTransform(smoothY, [-1, 1], [-5, 7]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current || !isFinePointer()) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!prefersReduced) {
      ptrX.set((x / rect.width) * 2 - 1);
      ptrY.set((y / rect.height) * 2 - 1);
    }
    if (frontSheenRef.current) {
      frontSheenRef.current.style.setProperty('--fx', `${x}px`);
      frontSheenRef.current.style.setProperty('--fy', `${y}px`);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    ptrX.set(0);
    ptrY.set(0);
  };

  useGSAP(
    () => {
      if (isMobileOrTouch() || prefersReduced || !sectionRef.current) return;
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 55%',
        end: 'bottom 42%',
        onEnter: () => setScrollOpen(true),
        onLeave: () => setScrollOpen(false),
        onEnterBack: () => setScrollOpen(true),
        onLeaveBack: () => setScrollOpen(false),
      });
    },
    { scope: sectionRef, dependencies: [prefersReduced] }
  );

  const isOpen = isHovered || scrollOpen;

  return (
    <section
      id="vault"
      ref={sectionRef}
      aria-labelledby="vault-heading"
      className="relative z-10 scroll-mt-24 overflow-x-clip overflow-y-visible sm:scroll-mt-28"
      style={{
        paddingTop: 'clamp(6rem, 11vw, 9.5rem)',
        paddingBottom: 'var(--section-py)',
      }}
    >
      <FlutedGlassBackdrop variant="vault" />
      {FOLDER_FRONT_CLIP_SVG}

      <div className="studio-container relative z-10">
        <div
          className="grid grid-cols-1 items-center lg:grid-cols-12"
          style={{ gap: 'clamp(2.5rem, 4vw, 3.5rem)' }}
        >
          {/* RIGHT COLUMN (RTL Start) */}
          <div className="flex flex-col items-center text-center lg:col-span-5 lg:items-start lg:text-right">
            <div dir="ltr" className="mb-3 inline-flex items-center gap-3">
              <span
                className="font-en-ui font-bold uppercase tracking-[0.22em] text-[#818CF8]"
                style={{ fontSize: 'var(--type-micro)' }}
              >
                01 // INTERACTIVE ARCHIVE
              </span>
              <span className="h-[1px] w-10 bg-indigo-400/45" />
            </div>

            <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 lg:justify-start">
              <DisplayReveal
                as="h2"
                id="vault-heading"
                lang="ar"
                text="تصفّح شغلي"
                className="font-ar-display text-[#FFFFFF]"
                style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
              />
              <span className="relative inline-block">
                <span
                  dir="ltr"
                  className="font-en-script inline-block -rotate-2 bg-gradient-to-r from-[#22D3EE] via-[#818CF8] to-[#A78BFA] bg-clip-text font-bold text-transparent"
                  style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.85rem)', lineHeight: 1.15 }}
                >
                  In One Place
                </span>
                <HandDrawnStroke
                  variant="underline"
                  color="#818CF8"
                  className="absolute -bottom-2 left-0 h-3.5 w-full"
                />
              </span>
            </div>

            <p
              className="font-ar-body mt-4 max-w-lg font-medium text-[#E2E8F0]"
              style={{ fontSize: 'var(--type-hero-sub)', lineHeight: 1.65 }}
            >
              اختار القسم وشوف عينات من الشغل على طول.
            </p>

            {/* 4 Interactive Category Switcher Pills */}
            <div
              data-vault-pills
              onMouseEnter={() => {
                if (isFinePointer()) setIsPillsHovered(true);
              }}
              onMouseLeave={() => setIsPillsHovered(false)}
              className="mt-6 grid w-full max-w-lg grid-cols-2 gap-2.5 sm:mt-7"
            >
              {VAULT_CATEGORIES.map((cat) => {
                const selected = cat.key === activeCat;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectCategory(cat.key)}
                    className={`press-tactile relative flex min-h-[54px] items-center justify-between gap-2 overflow-hidden rounded-2xl border px-3 py-2.5 text-right transition-all sm:px-4 sm:py-3 ${
                      selected
                        ? 'border-indigo-300/55 bg-indigo-500/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.36),0_12px_32px_-10px_rgba(99,102,241,0.65)]'
                        : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-indigo-400/35 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    {selected && (
                      <m.span
                        layoutId="vaultActiveHighlight"
                        transition={{ type: 'spring', bounce: 0.12, duration: 0.4 }}
                        className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-l from-blue-600/25 via-indigo-500/20 to-cyan-400/15"
                      />
                    )}
                    <div className="relative z-10 flex min-w-0 flex-col items-start">
                      <span dir="ltr" className="font-en-ui truncate text-[13px] font-bold tracking-wide text-white sm:hidden">
                        {cat.mobileLabelEn}
                      </span>
                      <span dir="ltr" className="font-en-ui hidden truncate text-[14px] font-bold tracking-wide text-white sm:block">
                        {cat.labelEn}
                      </span>
                      <span className="font-ar-body truncate text-[12px] font-medium text-slate-300 sm:text-[13px]">
                        {cat.labelAr}
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      className={`font-en-ui tabular-nums relative z-10 shrink-0 text-[11px] font-bold sm:text-[12px] ${
                        selected ? 'text-cyan-300' : 'text-slate-400'
                      }`}
                    >
                      {cat.num}
                    </span>
                  </button>
                );
              })}
            </div>

            <div data-vault-cta className="mt-7 mb-[clamp(2.5rem,5vw,4rem)] lg:mb-0">
              <LiquidGlass className="inline-block rounded-full p-1">
                <button
                  type="button"
                  onClick={() => onJumpToCategory(activeCat)}
                  className="roll-trigger press-tactile font-ar-body inline-flex min-h-[46px] min-w-[292px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-l from-[#2563EB] via-[#4F46E5] to-[#0EA5E9] px-6 py-2.5 text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_12px_32px_-8px_rgba(79,70,229,0.75)] hover:brightness-110"
                >
                  <RollText>{`شوف كل شغل ${currentCatMeta.labelAr}`}</RollText>
                  <ArrowDownLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </LiquidGlass>
            </div>
          </div>

          {/* LEFT COLUMN (RTL End — Sculpted 3D Glass Folder) */}
          <div className="flex flex-col items-center justify-center overflow-visible lg:col-span-7">
            <div
              ref={stageRef}
              dir="ltr"
              data-ambient-paused={isAmbientRunning ? 'false' : 'true'}
              onMouseEnter={() => {
                if (isFinePointer()) setIsHovered(true);
              }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative flex w-full flex-col items-center overflow-visible"
              style={{
                maxWidth: 'min(100%, 560px)',
                paddingTop: 'clamp(5.5rem, 11vw, 7.5rem)',
                paddingBottom: 'clamp(1.5rem, 3vw, 2.5rem)',
                perspective: 1600,
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[34%] top-[44%] h-[300px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 md:blur-[110px]"
                style={{
                  background:
                    'radial-gradient(ellipse, rgba(129,140,248,0.36) 0%, rgba(59,130,246,0.20) 44%, transparent 74%)',
                }}
              />

              <m.div
                style={
                  prefersReduced
                    ? { transformStyle: 'preserve-3d' }
                    : { rotateX: rigRotX, rotateY: rigRotY, transformStyle: 'preserve-3d' }
                }
                className="relative aspect-[560/420] w-full select-none"
              >
                <div
                  data-folder-ambient-rig
                  style={{ transformStyle: 'preserve-3d' }}
                  className="glass-folder-rig-ambient relative h-full w-full"
                >
                {/* LAYER 1: BACK GLASS PLATE */}
                <div style={{ transform: 'translateZ(0px)' }} className="pointer-events-none absolute inset-0">
                  {FOLDER_BACK_PLATE_SVG}
                </div>

                {/* LAYER 2: 3-CARD OVERLAPPING FAN DECK */}
                <div
                  style={{
                    transformStyle: 'preserve-3d',
                    clipPath: 'inset(-95% -45% 0% -45%)',
                  }}
                  className="glass-folder-fan-ambient absolute inset-x-[2%] -top-[34%] bottom-[8%] z-10 flex items-start justify-center"
                >
                  <AnimatePresence mode="popLayout">
                    {activeArtworks.map((project, idx) => {
                      const view = project.views.main;
                      const layout = getFanCardLayout(idx, view.aspectRatio > 1.35, isMobileVw);

                      return (
                        <m.button
                          key={`${activeCat}-${project.id}`}
                          type="button"
                          data-folder-fan-card
                          onClick={() => onSelectProject(project, categoryProjects)}
                          aria-label={`فتح عمل ${currentCatMeta.labelEn} رقم ${idx + 1}`}
                          initial={
                            prefersReduced
                              ? { opacity: 0, x: layout.restX }
                              : { opacity: 0, x: layout.restX, y: 44, scale: 0.92, rotate: layout.restRotate }
                          }
                          animate={
                            prefersReduced
                              ? { opacity: 1, x: layout.restX, y: layout.restY, rotate: layout.restRotate }
                              : {
                                  opacity: 1,
                                  x: isOpen ? layout.openX : layout.restX,
                                  y: isOpen ? layout.openY : layout.restY,
                                  scale: 1,
                                  rotate: isOpen ? layout.openRotate : layout.restRotate,
                                }
                          }
                          exit={
                            prefersReduced
                              ? { opacity: 0, x: layout.restX }
                              : { opacity: 0, x: layout.restX, y: 36, scale: 0.92 }
                          }
                          transition={{ type: 'spring', stiffness: 185, damping: 20, delay: idx * 0.04 }}
                          className={`group absolute left-1/2 cursor-pointer overflow-hidden rounded-[16px] border border-white/25 bg-[#090C18] shadow-[0_24px_54px_rgba(0,0,0,0.88)] transition-colors hover:border-indigo-300/65 ${layout.zClass} ${layout.sizeClass}`}
                          style={{ aspectRatio: `${view.aspectRatio}` }}
                        >
                          <img
                            src={view.thumb}
                            alt={`${currentCatMeta.labelEn} Sample ${idx + 1}`}
                            width={view.thumbWidth}
                            height={view.thumbHeight}
                            loading="lazy"
                            decoding="async"
                            className="block h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-black/55 via-black/18 to-transparent"
                          />
                        </m.button>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* LAYER 3: FROSTED LIQUID-GLASS POCKET */}
                <div
                  style={{ transform: 'translateZ(50px)', transformStyle: 'preserve-3d' }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-[14%] z-20"
                >
                  <m.div
                    animate={prefersReduced ? undefined : { rotateX: isHovered ? -13 : isOpen ? -7 : 0 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                    style={{ transformOrigin: '50% 96%', transformStyle: 'preserve-3d' }}
                    className="relative h-full w-full"
                  >
                    <div
                      style={{ transformOrigin: '50% 96%', transformStyle: 'preserve-3d' }}
                      className="glass-folder-pocket-ambient relative h-full w-full"
                    >
                    <div
                      className="relative h-full w-full overflow-hidden md:backdrop-blur-[24px] md:backdrop-saturate-[185%]"
                      style={{
                        clipPath: 'url(#glass-folder-front-clip)',
                        WebkitClipPath: 'url(#glass-folder-front-clip)',
                        background:
                          'linear-gradient(148deg, rgba(199,210,254,0.22) 0%, rgba(16,18,34,0.88) 34%, rgba(10,12,24,0.92) 68%, rgba(99,102,241,0.24) 100%)',
                      }}
                    >
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `
                            radial-gradient(ellipse 64% 34% at 46% 102%, rgba(165,180,252,0.58) 0%, rgba(99,102,241,0.36) 38%, rgba(56,189,248,0.16) 62%, transparent 82%),
                            radial-gradient(ellipse 22% 74% at 0% 52%, rgba(255,255,255,0.34) 0%, rgba(165,180,252,0.18) 38%, transparent 72%),
                            linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 22%)
                          `,
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute bottom-[6%] right-[5%] h-[130px] w-[120px] rounded-full md:bg-black/55 md:blur-[18px]"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.18) 46%, transparent 72%)',
                        }}
                      />
                      <div
                        ref={frontSheenRef}
                        className="absolute inset-0 transition-opacity duration-300"
                        style={{
                          opacity: isHovered ? 0.95 : 0.3,
                          background:
                            'radial-gradient(300px circle at var(--fx, 35%) var(--fy, 35%), rgba(255,255,255,0.18) 0%, rgba(165,180,252,0.08) 38%, transparent 72%)',
                        }}
                      />

                      <div className="relative z-10 flex h-full flex-col justify-between px-5 pt-[15%] pb-4 sm:px-10 sm:pt-[15%] sm:pb-7">
                        <div className="flex items-start justify-between gap-3 sm:gap-4">
                          <div className="flex flex-col items-start">
                            <span className="font-en-display block text-[clamp(1.5rem,7vw,2.2rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#FFFFFF] sm:text-[clamp(1.95rem,4.2vw,3.35rem)]">
                              Fabio
                            </span>
                            <span className="font-en-display block bg-gradient-to-b from-[#FFFFFF] via-[#E2E8F0] to-[#94A3B8] bg-clip-text text-[clamp(1.5rem,7vw,2.2rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-transparent sm:text-[clamp(1.95rem,4.2vw,3.35rem)]">
                              Portfolio
                            </span>
                            {FOLDER_CROSSHAIR_SVG}
                          </div>

                          <div className="flex flex-col items-end pt-0.5 text-right sm:pt-1.5">
                            <div className="glass-keycap-3d flex h-10 w-10 items-center justify-center rounded-[12px] sm:h-14 sm:w-14 sm:rounded-[17px]">
                              <span className="font-en-display text-[17px] font-bold tracking-tight text-white sm:text-[24px]">
                                Ps
                              </span>
                            </div>
                            <div className="font-en-ui mt-1.5 flex flex-col gap-0.5 text-[7.5px] font-bold uppercase tracking-[0.18em] text-slate-300/80 sm:mt-2 sm:text-[10px] sm:tracking-[0.22em]">
                              <span>VISUALS</span>
                              <span>FOR</span>
                              <span>BOLD</span>
                              <span>BRANDS</span>
                            </div>
                          </div>
                        </div>

                        <div className="font-en-ui flex items-center justify-between border-t border-white/[0.08] pt-2 text-[8px] font-bold uppercase tracking-[0.1em] text-slate-200/85 sm:pt-3 sm:text-[10.5px] sm:tracking-[0.22em]">
                          <span>SOCIAL</span>
                          <span>COVERS</span>
                          <span>THUMBNAILS</span>
                          <span className="pr-11 sm:pr-16">BRANDING</span>
                        </div>
                      </div>
                    </div>

                    {FOLDER_FRONT_BEVEL_SVG}
                    </div>
                  </m.div>
                </div>

                {/* LAYER 4: 3D OBSIDIAN & CHROME CURSOR ARROW */}
                <div
                  style={{ transform: 'translateZ(96px)', transformStyle: 'preserve-3d' }}
                  className="pointer-events-none absolute -bottom-[6%] -right-[1%] z-[60] h-[22%] w-[18%] sm:-bottom-[10%] sm:-right-[4%] sm:h-[32%] sm:w-[22%]"
                >
                  <m.div
                    style={prefersReduced ? undefined : { x: cursorFloatX, y: cursorFloatY }}
                    animate={
                      prefersReduced
                        ? undefined
                        : { scale: isHovered ? 1.07 : 1, rotate: isHovered ? -4 : 0 }
                    }
                    transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                    className="h-full w-full"
                  >
                    <div className="glass-folder-cursor-ambient h-full w-full">
                      {FOLDER_CURSOR_ARROW_SVG}
                    </div>
                  </m.div>
                </div>
                </div>
              </m.div>

              {/* LAYER 5: DIFFUSED GLOSSY STUDIO TABLE REFLECTION */}
              <div aria-hidden="true" className="pointer-events-none relative mt-1 h-24 w-[94%]">
                <div
                  className="absolute inset-x-0 -top-2 h-24 md:rounded-full md:blur-[28px]"
                  style={{
                    background:
                      'radial-gradient(ellipse 56% 64% at 48% 22%, rgba(224,231,255,0.34) 0%, rgba(129,140,248,0.32) 30%, rgba(99,102,241,0.14) 54%, transparent 74%)',
                  }}
                />
                <div
                  className="mx-auto mt-1 hidden h-[5px] w-[78%] rounded-full md:block md:blur-[3.5px]"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.68) 20%, rgba(199,210,254,0.88) 48%, rgba(129,140,248,0.65) 76%, transparent 100%)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
