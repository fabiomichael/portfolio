import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { m, useReducedMotion, type PanInfo } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { GlareCard } from './GlareCard';
import { LiquidGlass } from './LiquidGlass';
import { DisplayReveal } from './KineticType';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedShowcaseProps {
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject, list: PortfolioProject[]) => void;
}

const MOBILE_AUTO_INTERVAL_MS = 3200;
const MOBILE_RESUME_DELAY_MS = 3500;

function useViewportWidth() {
  const [vw, setVw] = useState<number>(() =>
    typeof window === 'undefined' ? 1440 : window.innerWidth
  );
  useEffect(() => {
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVw(window.innerWidth), 120);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return vw;
}

export function FeaturedShowcase({
  projects,
  onSelectProject,
}: FeaturedShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageParallaxRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const mobileSlideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const didDragRef = useRef(false);
  const dragResetTimerRef = useRef(0);
  const resumeAutoTimerRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const isTouchingRef = useRef(false);
  const mobileSwipedRef = useRef(false);
  const scrollRafRef = useRef(0);
  const activeIndexRef = useRef(0);

  const prefersReduced = useReducedMotion();
  const vw = useViewportWidth();
  const isMobile = vw < 768;

  // STRICT FILTER: ONLY `social-media` designs — ZERO Book Covers allowed!
  const socialMediaItems = useMemo(() => {
    const onlySocial = projects.filter((p) => p.category === 'social-media');
    const featuredFirst = [
      ...onlySocial.filter((p) => p.featured),
      ...onlySocial.filter((p) => !p.featured),
    ];
    return featuredFirst.slice(0, 8);
  }, [projects]);

  const count = socialMediaItems.length;
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.min(2, Math.max(0, Math.floor(socialMediaItems.length / 2)))
  );
  activeIndexRef.current = activeIndex;
  const [isInView, setIsInView] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [isAutoPaused, setIsAutoPaused] = useState(false);

  useEffect(
    () => () => {
      window.clearTimeout(dragResetTimerRef.current);
      window.clearTimeout(resumeAutoTimerRef.current);
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    },
    []
  );

  // Desktop subtle horizontal parallax only
  useGSAP(
    () => {
      if (prefersReduced || isMobile || !sectionRef.current || !stageParallaxRef.current) {
        return;
      }
      gsap.fromTo(
        stageParallaxRef.current,
        { x: 20 },
        {
          x: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );
    },
    { scope: sectionRef, dependencies: [prefersReduced, isMobile] }
  );

  // Track viewport visibility & tab hidden state for safe mobile auto-scroll
  useEffect(() => {
    if (!isMobile || !sectionRef.current) return;
    const el = sectionRef.current;

    const observer = new IntersectionObserver(
      (entries) => setIsInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.2 }
    );
    observer.observe(el);

    const onVis = () => setIsTabHidden(document.hidden);
    onVis();
    document.addEventListener('visibilitychange', onVis);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [isMobile]);

  // Browser-agnostic RTL-safe centering via getBoundingClientRect + scrollBy (never scrolls vertically)
  const scrollMobileToIndex = useCallback((idx: number, smooth = true) => {
    const track = mobileTrackRef.current;
    const slide = mobileSlideRefs.current[idx];
    if (!track || !slide) return;
    const trackRect = track.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();
    const delta =
      slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2);
    if (Math.abs(delta) < 1) return;
    track.scrollBy({
      left: delta,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  // Immediately center initial active card on mobile mount/switch with zero jump or dim mismatch
  useLayoutEffect(() => {
    if (!isMobile) return;
    scrollMobileToIndex(activeIndex, false);
    // Only align on mount / breakpoint entry
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, scrollMobileToIndex]);

  const pauseAutoTemporarily = useCallback(() => {
    if (!isMobile) return;
    setIsAutoPaused(true);
    window.clearTimeout(resumeAutoTimerRef.current);
    resumeAutoTimerRef.current = window.setTimeout(() => {
      setIsAutoPaused(false);
    }, MOBILE_RESUME_DELAY_MS);
  }, [isMobile]);

  const holdAutoWhileTouching = useCallback(() => {
    if (!isMobile) return;
    isTouchingRef.current = true;
    window.clearTimeout(resumeAutoTimerRef.current);
    setIsAutoPaused(true);
  }, [isMobile]);

  // Smooth mobile auto-advance (pauses off-screen, on tab hidden, reduced motion, or user touch)
  useEffect(() => {
    if (!isMobile || count < 2 || prefersReduced || !isInView || isTabHidden || isAutoPaused) {
      return;
    }
    const id = window.setInterval(() => {
      const next = (activeIndexRef.current + 1) % count;
      activeIndexRef.current = next;
      setActiveIndex(next);
      scrollMobileToIndex(next, true);
    }, MOBILE_AUTO_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [isMobile, count, prefersReduced, isInView, isTabHidden, isAutoPaused, scrollMobileToIndex]);

  // Live 1:1 scroll-spy syncing counter + pagination dots + active scale during manual swipe & auto-scroll
  const handleMobileScroll = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const track = mobileTrackRef.current;
      if (!track) return;
      const trackRect = track.getBoundingClientRect();
      const centerX = trackRect.left + trackRect.width / 2;

      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < mobileSlideRefs.current.length; i++) {
        const el = mobileSlideRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - centerX);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      setActiveIndex((cur) => (cur === bestIdx ? cur : bestIdx));
    });
  }, []);

  const handleMobilePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    touchStartRef.current = { x: e.clientX, y: e.clientY };
    mobileSwipedRef.current = false;
    holdAutoWhileTouching();
  };

  const handleMobilePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    if (!start) return;
    if (Math.abs(e.clientX - start.x) > 10 || Math.abs(e.clientY - start.y) > 10) {
      mobileSwipedRef.current = true;
    }
  };

  const handleMobilePointerEnd = () => {
    touchStartRef.current = null;
    isTouchingRef.current = false;
    pauseAutoTemporarily();
  };

  const handleMobilePointerCancel = () => {
    touchStartRef.current = null;
    if (!isTouchingRef.current) pauseAutoTemporarily();
  };

  const selectIndex = useCallback(
    (nextIdx: number, fromUser = true) => {
      if (count === 0) return;
      const normalized = ((nextIdx % count) + count) % count;
      setActiveIndex(normalized);
      if (isMobile) {
        if (fromUser) pauseAutoTemporarily();
        scrollMobileToIndex(normalized, true);
      }
    },
    [count, isMobile, pauseAutoTemporarily, scrollMobileToIndex]
  );

  if (count === 0) return null;

  // Desktop 3D coverflow geometry (100% preserved)
  const maxCardWidth = Math.round(Math.min(360, Math.max(230, vw * 0.28)));
  const baseStageHeight = Math.round(maxCardWidth * 1.18);
  const xStep = Math.round(maxCardWidth * 1.14);

  const goPrev = () => selectIndex(activeIndex - 1, true);
  const goNext = () => selectIndex(activeIndex + 1, true);

  const getOffset = (idx: number) => {
    let diff = idx - activeIndex;
    const half = count / 2;
    if (diff > half) diff -= count;
    if (diff < -half) diff += count;
    return diff;
  };

  const handleDesktopDragStart = () => {
    window.clearTimeout(dragResetTimerRef.current);
    didDragRef.current = true;
  };

  const handleDesktopDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const projected = info.offset.x + info.velocity.x * 0.16;
    if (projected < -55) goNext();
    else if (projected > 55) goPrev();

    window.clearTimeout(dragResetTimerRef.current);
    dragResetTimerRef.current = window.setTimeout(() => {
      didDragRef.current = false;
    }, 150);
  };

  return (
    <section
      id="showcase"
      ref={sectionRef}
      aria-labelledby="showcase-heading"
      className="section-fluid-py relative z-10 scroll-mt-24 overflow-x-clip sm:scroll-mt-28"
    >
      <div className="studio-container relative z-10">
        {/* Crisp Solid 100%-Visible Header */}
        <div
          className="mb-8 flex flex-col items-start justify-between lg:mb-10 lg:flex-row lg:items-end"
          style={{ gap: 'var(--grid-gap)' }}
        >
          <div>
            <div dir="ltr" className="mb-2.5 inline-flex items-center gap-3 sm:mb-3">
              <span
                className="font-en-ui font-bold uppercase tracking-[0.2em] text-[#38BDF8]"
                style={{ fontSize: 'var(--type-micro)' }}
              >
                02 // SOCIAL MEDIA
              </span>
              <span className="h-[1px] w-10 bg-sky-400/45" />
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <DisplayReveal
                as="h2"
                id="showcase-heading"
                lang="ar"
                text="شغل"
                className="font-ar-display text-[#FFFFFF]"
                style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
              />
              <DisplayReveal
                as="span"
                lang="ar"
                delay={0.08}
                text="السوشيال"
                className="font-ar-display text-[#38BDF8]"
                style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
              />
            </div>

            <p
              className="font-ar-body mt-2.5 font-medium text-[#E2E8F0]"
              style={{ fontSize: 'var(--type-hero-sub)', lineHeight: 1.65 }}
            >
              بوستات وإعلانات سوشيال ميديا تشد الانتباه وتوقف السكرول.
            </p>
          </div>

          {/* Apple Liquid Glass Navigation */}
          <LiquidGlass className="rounded-full p-1" interactiveSheen={false}>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="التصميم السابق"
                className="press-tactile inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-slate-200 transition-colors hover:bg-white/12 hover:text-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <span
                dir="ltr"
                className="font-en-ui tabular-nums px-2.5 text-[14px] font-bold tracking-wider text-[#38BDF8] sm:px-3"
              >
                {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goNext}
                aria-label="التصميم التالي"
                className="press-tactile inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-slate-200 transition-colors hover:bg-white/12 hover:text-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
          </LiquidGlass>
        </div>

        {/* ===================================================================
            MOBILE (< 768px): 1:1 NATIVE FINGER-TRACKING RTL SNAP + AUTO-SCROLL
            - Tracks finger 1:1 with natural iOS/Android momentum, zero vertical scroll lock
            - Centered active card ALWAYS renders at opacity: 1 & 100% crisp brightness
            =================================================================== */}
        {isMobile ? (
          <div className="-mx-5">
            <div
              ref={mobileTrackRef}
              dir="rtl"
              data-showcase-mobile-track
              data-auto-paused={isAutoPaused || !isInView || isTabHidden ? 'true' : 'false'}
              onScroll={handleMobileScroll}
              onTouchStart={holdAutoWhileTouching}
              onTouchEnd={handleMobilePointerEnd}
              onTouchCancel={handleMobilePointerEnd}
              onPointerDown={handleMobilePointerDown}
              onPointerMove={handleMobilePointerMove}
              onPointerUp={handleMobilePointerEnd}
              onPointerCancel={handleMobilePointerCancel}
              className="no-scrollbar relative flex snap-x snap-mandatory items-center gap-3.5 overflow-x-auto px-[13vw] py-4"
              style={{
                scrollPaddingInline: '13vw',
                touchAction: 'pan-x pan-y',
                overscrollBehaviorX: 'contain',
              }}
            >
              {socialMediaItems.map((project, idx) => {
                const view = project.views.main;
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={project.id}
                    ref={(el) => {
                      mobileSlideRefs.current[idx] = el;
                    }}
                    data-showcase-card
                    data-active={isActive ? 'true' : 'false'}
                    className={`w-[clamp(248px,74vw,330px)] shrink-0 snap-center will-change-transform transition-[transform,opacity] duration-300 ease-out ${
                      isActive ? 'scale-100 opacity-100' : 'scale-[0.93] opacity-85'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (mobileSwipedRef.current) {
                          mobileSwipedRef.current = false;
                          return;
                        }
                        if (isActive) {
                          onSelectProject(project, socialMediaItems);
                        } else {
                          selectIndex(idx, true);
                        }
                      }}
                      aria-label={`فتح تصميم Social Media رقم ${idx + 1}`}
                      className={`block w-full overflow-hidden rounded-[20px] border bg-[#060812] transition-shadow duration-300 ${
                        isActive
                          ? 'border-sky-400/45 shadow-[0_22px_52px_-16px_rgba(0,0,0,0.9),0_0_32px_-14px_rgba(59,130,246,0.48)]'
                          : 'border-white/14 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.8)]'
                      }`}
                    >
                      <img
                        src={view.thumb}
                        alt={`Social Media Design ${idx + 1}`}
                        width={view.thumbWidth}
                        height={view.thumbHeight}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        className="block max-h-[410px] h-auto w-full object-contain"
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ===================================================================
             DESKTOP (>= 768px): TRUE NATURAL-ASPECT 3D SPRING COVERFLOW STAGE
             =================================================================== */
          <div ref={stageParallaxRef} className="py-2">
            <m.div
              data-showcase-stage
              drag={prefersReduced ? false : 'x'}
              dragDirectionLock
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragStart={handleDesktopDragStart}
              onDragEnd={handleDesktopDragEnd}
              className="relative mx-auto flex w-full cursor-grab select-none items-center justify-center active:cursor-grabbing"
              style={{
                height: baseStageHeight + 70,
                perspective: 1300,
                touchAction: 'pan-y',
              }}
            >
              {socialMediaItems.map((project, idx) => {
                const offset = getOffset(idx);
                const abs = Math.abs(offset);
                const isCenter = offset === 0;
                if (abs > 2) return null;

                const view = project.views.main;
                const ratio = view.aspectRatio || view.thumbWidth / view.thumbHeight;
                let cardHeight = baseStageHeight;
                let cardWidth = Math.round(cardHeight * ratio);
                if (cardWidth > maxCardWidth) {
                  cardWidth = maxCardWidth;
                  cardHeight = Math.round(cardWidth / ratio);
                }

                const xShift = offset * -xStep;
                const yArc = abs === 0 ? 0 : abs === 1 ? 14 : 30;
                const scale = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.72;
                const rotateY =
                  abs === 0 ? 0 : abs === 1 ? Math.sign(offset) * 13 : Math.sign(offset) * 16;
                const opacity = abs === 0 ? 1 : abs === 1 ? 0.72 : 0.22;
                const zIndex = 30 - abs * 10;

                return (
                  <m.div
                    key={project.id}
                    data-showcase-card
                    data-active={isCenter ? 'true' : 'false'}
                    initial={false}
                    animate={
                      prefersReduced
                        ? { opacity: isCenter ? 1 : 0, scale: isCenter ? 1 : 0.96 }
                        : { x: xShift, y: yArc, scale, rotateY, opacity }
                    }
                    transition={{ type: 'spring', bounce: 0.06, duration: 0.54 }}
                    style={{
                      width: cardWidth,
                      height: cardHeight,
                      zIndex,
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute shrink-0 will-change-transform"
                  >
                    <GlareCard
                      tilt={isCenter}
                      maxTilt={6}
                      bottomBleed={isCenter}
                      onClick={() => {
                        if (didDragRef.current) return;
                        if (isCenter) {
                          onSelectProject(project, socialMediaItems);
                        } else {
                          selectIndex(idx, true);
                        }
                      }}
                      ariaLabel={`فتح تصميم Social Media رقم ${idx + 1}`}
                      className={`group h-full w-full rounded-[22px] p-0 transition-shadow duration-300 ${
                        isCenter
                          ? 'border-sky-400/35 shadow-[0_34px_86px_-18px_rgba(0,0,0,0.92),0_0_58px_-18px_rgba(59,130,246,0.5)]'
                          : 'shadow-[0_22px_46px_-20px_rgba(0,0,0,0.82)]'
                      }`}
                    >
                      <div className="h-full w-full overflow-hidden rounded-[22px] bg-[#060812]">
                        <img
                          src={view.thumb}
                          alt={`Social Media Design ${idx + 1}`}
                          width={view.thumbWidth}
                          height={view.thumbHeight}
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                          className="block h-full w-full object-contain transition-transform duration-350 ease-out group-hover:scale-[1.02]"
                        />
                      </div>
                    </GlareCard>
                  </m.div>
                );
              })}
            </m.div>
          </div>
        )}

        {/* Minimal Stage Indicator Dots (44px vertical touch target) */}
        <div className="mt-4 flex items-center justify-center gap-1 sm:mt-5 sm:gap-2">
          {socialMediaItems.map((p, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectIndex(idx, true)}
                aria-label={`عرض تصميم ${idx + 1}`}
                aria-current={isCurrent ? 'true' : undefined}
                className="flex min-h-[44px] min-w-[24px] items-center justify-center px-1"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'w-8 bg-gradient-to-l from-sky-400 to-indigo-500 shadow-[0_0_12px_rgba(129,140,248,0.8)] sm:w-9'
                      : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
