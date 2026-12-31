import { useMemo, useRef, useState } from 'react';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Maximize2, RotateCw } from 'lucide-react';
import type { CategoryKey, PortfolioProject } from '../types/portfolio';
import { getCleanCategoryLabel } from '../config/siteConfig';
import { isMobileOrTouch } from '../utils/pointer';
import { LiquidGlass } from './LiquidGlass';
import { GlareCard } from './GlareCard';
import { DisplayReveal } from './KineticType';

gsap.registerPlugin(ScrollTrigger);

export type GalleryFilterKey = CategoryKey;

interface GalleryProps {
  projects: PortfolioProject[];
  activeFilter: GalleryFilterKey;
  onFilterChange: (next: GalleryFilterKey) => void;
  onSelectProject: (project: PortfolioProject, visibleList: PortfolioProject[]) => void;
}

// Ordered RTL right-to-left: Social Media FIRST & default, ZERO 'الكل' tab
const FILTER_TABS: Array<{ key: GalleryFilterKey; label: string; mobileLabel: string }> = [
  { key: 'social-media', label: 'Social Media', mobileLabel: 'Social' },
  { key: 'book-covers', label: 'Book Covers', mobileLabel: 'Covers' },
  { key: 'thumbnails', label: 'YouTube Thumbnails', mobileLabel: 'YouTube' },
  { key: 'social-branding', label: 'Facebook Branding', mobileLabel: 'Facebook' },
];

export function Gallery({
  projects,
  activeFilter,
  onFilterChange,
  onSelectProject,
}: GalleryProps) {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = isMobileOrTouch();

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredProjects = useMemo(
    () => projects.filter((p) => p.category === activeFilter),
    [projects, activeFilter]
  );

  // Category-specific splits so ZERO orphan cards or awkward empty voids appear
  const { bookPortraits, bookSpreads } = useMemo(() => {
    if (activeFilter !== 'book-covers') {
      return { bookPortraits: [] as PortfolioProject[], bookSpreads: [] as PortfolioProject[] };
    }
    const portraits: PortfolioProject[] = [];
    const spreads: PortfolioProject[] = [];
    for (const p of filteredProjects) {
      if (p.aspectRatio > 1.15 || p.layoutType === 'spread') spreads.push(p);
      else portraits.push(p);
    }
    return { bookPortraits: portraits, bookSpreads: spreads };
  }, [activeFilter, filteredProjects]);

  const { fbCovers, fbProfiles } = useMemo(() => {
    if (activeFilter !== 'social-branding') {
      return { fbCovers: [] as PortfolioProject[], fbProfiles: [] as PortfolioProject[] };
    }
    const covers: PortfolioProject[] = [];
    const profiles: PortfolioProject[] = [];
    for (const p of filteredProjects) {
      if (p.subtype === 'fb-profile' || p.aspectRatio < 1.5) profiles.push(p);
      else covers.push(p);
    }
    return { fbCovers: covers, fbProfiles: profiles };
  }, [activeFilter, filteredProjects]);

  const orderedVisibleList = useMemo(() => {
    if (activeFilter === 'book-covers') return [...bookPortraits, ...bookSpreads];
    if (activeFilter === 'social-branding') return [...fbCovers, ...fbProfiles];
    return filteredProjects;
  }, [activeFilter, bookPortraits, bookSpreads, fbCovers, fbProfiles, filteredProjects]);

  useGSAP(
    () => {
      // On mobile/touch, skip GSAP clipPath + per-card ScrollTrigger (non-composited repaint killer)
      if (isMobile || prefersReduced || !gridRef.current) return;
      const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-gallery-card]');
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { clipPath: 'inset(6% 0% 0% 0% round 22px)', y: 14 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 22px)',
            y: 0,
            duration: 0.62,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });
    },
    { scope: gridRef, dependencies: [activeFilter, isMobile, prefersReduced] }
  );

  const renderTile = (project: PortfolioProject, extraClass = '') => {
    const view = project.views.main;
    const catLabel = getCleanCategoryLabel(project.category, project.subtype);
    const isFlippableBook =
      project.layoutType === 'front_back_pair' &&
      Boolean(project.views.front) &&
      Boolean(project.views.back);
    const isFlipped = Boolean(flippedIds[project.id]);

    return (
      <div
        key={project.id}
        data-gallery-card
        className={`will-change-transform ${extraClass}`}
      >
        <GlareCard
          onClick={() => onSelectProject(project, orderedVisibleList)}
          ariaLabel={`عرض ${catLabel}`}
          className="group h-full rounded-[16px] border-white/[0.08] bg-[#090C18] sm:rounded-[22px]"
        >
          <div className="book-3d-stage relative h-full overflow-hidden rounded-[16px] sm:rounded-[22px]">
            {isFlippableBook && project.views.front && project.views.back ? (
              <m.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 21 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-full"
              >
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                  className="w-full"
                >
                  <img
                    src={project.views.front.thumb}
                    alt={catLabel}
                    width={project.views.front.thumbWidth}
                    height={project.views.front.thumbHeight}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full transition-transform duration-350 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 h-full w-full"
                >
                  <img
                    src={project.views.back.thumb}
                    alt={`${catLabel} — Back`}
                    width={project.views.back.thumbWidth}
                    height={project.views.back.thumbHeight}
                    loading="lazy"
                    decoding="async"
                    className="block h-full w-full object-cover"
                  />
                </div>
              </m.div>
            ) : (
              <img
                src={view.thumb}
                alt={catLabel}
                width={view.thumbWidth}
                height={view.thumbHeight}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full transition-transform duration-350 ease-out group-hover:scale-[1.03]"
              />
            )}

            {/* Mobile Touch-Accessible 3D Flip Pill on Paired Book Covers */}
            {isFlippableBook && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFlip(project.id);
                }}
                aria-label="اقلب الغلاف 3D"
                className="press-tactile absolute bottom-1.5 left-1.5 z-20 flex h-[44px] w-[44px] items-center justify-center md:hidden"
              >
                <span className="font-en-ui inline-flex h-[32px] w-[32px] items-center justify-center rounded-full border border-sky-300/45 bg-[#070A16]/92 text-sky-200 shadow-lg">
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            )}

            {/* Hover-Only Apple Liquid Glass Overlay Pill (Desktop fine pointer) */}
            <div className="absolute inset-x-3 bottom-3 z-20 hidden translate-y-2.5 opacity-0 transition-all duration-250 ease-out group-hover:translate-y-0 group-hover:opacity-100 md:block">
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/18 bg-[#070A16]/85 px-3.5 py-2.5 backdrop-blur-md">
                <span className="font-en-ui truncate text-[13px] font-bold text-white">
                  {catLabel}
                </span>

                <div className="flex items-center gap-2">
                  {isFlippableBook && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFlip(project.id);
                      }}
                      aria-label="اقلب الغلاف 3D"
                      className="press-tactile font-en-ui inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-400/15 px-2.5 py-1 text-[11px] font-bold text-sky-200 transition-colors hover:bg-sky-400/28 hover:text-white"
                    >
                      <RotateCw className="h-3 w-3" aria-hidden="true" />
                      <span>3D Flip</span>
                    </button>
                  )}
                  <Maximize2 className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </GlareCard>
      </div>
    );
  };

  const renderCategoryGrid = () => {
    // 1. SOCIAL MEDIA: Clean 2-col mobile (gap-3), 3-col lg, 4-col xl
    if (activeFilter === 'social-media') {
      return (
        <div className="grid grid-cols-2 items-start gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          {filteredProjects.map((project) => renderTile(project))}
        </div>
      );
    }

    // 2. BOOK COVERS: 2-col portrait grid on mobile (gap-3), 1-col full-width for wide spreads
    if (activeFilter === 'book-covers') {
      return (
        <div className="space-y-4 sm:space-y-6">
          {bookPortraits.length > 0 && (
            <div className="grid grid-cols-2 items-start gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {bookPortraits.map((project) => renderTile(project))}
            </div>
          )}
          {bookSpreads.length > 0 && (
            <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-5 md:grid-cols-2 lg:gap-6">
              {bookSpreads.map((project) => renderTile(project))}
            </div>
          )}
        </div>
      );
    }

    // 3. YOUTUBE THUMBNAILS: Crisp 1-col full-width 16:9 on mobile -> 2-col md -> 3-col lg+
    if (activeFilter === 'thumbnails') {
      return (
        <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filteredProjects.map((project) => renderTile(project))}
        </div>
      );
    }

    // 4. FACEBOOK BRANDING: Crisp 1-col full-width covers on mobile, square avatars 2-col together
    //    Desktop lg+: preserves height-matched 2.28fr : 1fr pairing
    const primaryCover = fbCovers[0];
    const primaryProfile = fbProfiles[0];
    const remainingCovers = fbCovers.slice(1);
    const remainingProfiles = fbProfiles.slice(1);

    return (
      <div className="space-y-4 sm:space-y-6">
        {primaryCover && primaryProfile ? (
          <div className="grid grid-cols-1 items-center gap-3.5 sm:gap-5 lg:grid-cols-[2.28fr_1fr] lg:gap-6">
            {renderTile(primaryCover)}
            {fbProfiles.length === 1
              ? renderTile(primaryProfile, 'mx-auto w-full max-w-[240px] lg:max-w-none')
              : renderTile(primaryProfile, 'hidden lg:block')}
          </div>
        ) : (
          fbCovers.length > 0 && (
            <div className="grid grid-cols-1 gap-3.5 sm:gap-6 lg:grid-cols-2">
              {fbCovers.map((c) => renderTile(c))}
            </div>
          )
        )}

        {remainingCovers.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-3.5 sm:gap-6 ${
              remainingCovers.length >= 2 ? 'lg:grid-cols-2' : ''
            }`}
          >
            {remainingCovers.map((cover) => renderTile(cover))}
          </div>
        )}

        {/* Mobile 2-column grid when 2+ square avatars exist */}
        {fbProfiles.length >= 2 && (
          <div className="grid grid-cols-2 gap-3 lg:hidden">
            {fbProfiles.map((prof) => renderTile(prof))}
          </div>
        )}

        {remainingProfiles.length > 0 && (
          <div className="hidden grid-cols-2 gap-5 sm:grid-cols-3 lg:grid lg:grid-cols-4 lg:gap-6">
            {remainingProfiles.map((prof) => renderTile(prof))}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="section-fluid-py relative z-10 scroll-mt-24 sm:scroll-mt-28"
    >
      <div className="studio-container">
        {/* Clean Unobstructed Gallery Header */}
        <div
          className="mb-8 flex flex-col items-start justify-between lg:mb-10 lg:flex-row lg:items-end"
          style={{ gap: 'var(--grid-gap)' }}
        >
          <div>
            <div dir="ltr" className="mb-3 inline-flex items-center gap-3">
              <span
                className="font-en-ui font-bold uppercase tracking-[0.2em] text-[#38BDF8]"
                style={{ fontSize: 'var(--type-micro)' }}
              >
                03 // VISUAL ARCHIVE
              </span>
              <span className="h-[1px] w-10 bg-sky-400/45" />
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <DisplayReveal
                as="h2"
                id="gallery-heading"
                lang="ar"
                text="أرشيف"
                className="font-ar-display text-[#FFFFFF]"
                style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
              />
              <DisplayReveal
                as="span"
                lang="ar"
                delay={0.08}
                text="الأعمال"
                className="font-ar-display text-[#38BDF8]"
                style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
              />
            </div>
          </div>

          <p
            className="font-ar-body font-medium text-[#E2E8F0]"
            style={{ fontSize: 'var(--type-hero-sub)', lineHeight: 1.65 }}
          >
            دوس على أي تصميم عشان تشوفه بالحجم الكامل، واقلب أغلفة المذكرات{' '}
            <span dir="ltr" className="font-en-ui inline-block whitespace-nowrap font-bold text-[#38BDF8]">
              3D
            </span>
          </p>
        </div>

        {/* Sticky Floating Apple Liquid Glass Filter Dock (4 Tabs, Single-Row Scrollable + Pinned Counter) */}
        <div
          className="sticky z-30 mb-7 flex justify-center sm:mb-8 lg:mb-9"
          style={{ top: 'max(4.65rem, calc(env(safe-area-inset-top, 0px) + 4.25rem))' }}
        >
          <LiquidGlass className="w-full max-w-full rounded-full p-1 sm:w-auto sm:p-1.5">
            <div className="flex items-center justify-between gap-1">
              <div
                role="tablist"
                aria-label="تصنيفات الأرشيف"
                className="no-scrollbar flex flex-1 items-center justify-between gap-0.5 overflow-x-auto sm:justify-start sm:gap-1"
              >
                {FILTER_TABS.map((tab) => {
                  const isActive = activeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={(e) => {
                        onFilterChange(tab.key);
                        e.currentTarget.blur();
                      }}
                      className={`press-tactile font-en-ui relative min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-[12.5px] font-bold outline-none transition-colors focus:outline-none focus-visible:outline-none sm:px-4 sm:text-[15px] ${
                        isActive ? 'text-white' : 'text-slate-200 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <m.span
                          layoutId="archiveGlassPill"
                          transition={{ type: 'spring', bounce: 0, duration: 0.38 }}
                          className="absolute inset-0 z-0 rounded-full bg-gradient-to-l from-[#2563EB] to-[#0EA5E9] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_24px_-4px_rgba(37,99,235,0.82)]"
                        />
                      )}
                      <span className="relative z-10 sm:hidden">{tab.mobileLabel}</span>
                      <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Per-Category Project Counter Badge Pinned Cleanly on End */}
              <div
                dir="ltr"
                aria-label="عدد الأعمال في القسم"
                className="font-en-ui tabular-nums relative mx-0.5 flex h-[32px] min-w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-400/25 bg-sky-400/12 px-2 text-[12px] font-bold text-sky-200 sm:mx-1.5 sm:min-w-[44px] sm:px-3 sm:text-[13px]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <m.span
                    key={`${activeFilter}-${filteredProjects.length}`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  >
                    {String(filteredProjects.length).padStart(2, '0')}
                  </m.span>
                </AnimatePresence>
              </div>
            </div>
          </LiquidGlass>
        </div>

        <AnimatePresence mode="wait">
          <m.div
            key={activeFilter}
            ref={gridRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderCategoryGrid()}
          </m.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
