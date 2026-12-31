import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  const didDragRef = useRef(false);
  const dragResetTimerRef = useRef(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => () => window.clearTimeout(dragResetTimerRef.current), []);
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

  const selectIndex = useCallback(
    (nextIdx: number) => {
      if (count === 0) return;
      setActiveIndex(((nextIdx % count) + count) % count);
    },
    [count]
  );

  if (count === 0) return null;

  // Responsive 3D coverflow geometry: full crisp centered card + balanced side peeks on both Mobile & Desktop
  const maxCardWidth = isMobile
    ? Math.round(Math.min(320, Math.max(240, vw * 0.72)))
    : Math.round(Math.min(360, Math.max(230, vw * 0.28)));
  const baseStageHeight = Math.round(maxCardWidth * 1.18);
  const xStep = Math.round(maxCardWidth * (isMobile ? 0.78 : 1.14));
  const maxVisibleOffset = isMobile ? 1 : 2;

  const goPrev = () => selectIndex(activeIndex - 1);
  const goNext = () => selectIndex(activeIndex + 1);

  const getOffset = (idx: number) => {
    let diff = idx - activeIndex;
    const half = count / 2;
    if (diff > half) diff -= count;
    if (diff < -half) diff += count;
    return diff;
  };

  const handleDragStart = () => {
    window.clearTimeout(dragResetTimerRef.current);
    didDragRef.current = true;
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const projected = info.offset.x + info.velocity.x * 0.16;
    const threshold = isMobile ? 42 : 55;
    if (projected < -threshold) goNext();
    else if (projected > threshold) goPrev();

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
            UNIFIED GPU-COMPOSITED 3D SPRING COVERFLOW STAGE (Mobile & Desktop)
            Centered active card ALWAYS renders at opacity: 1 & full brightness.
            =================================================================== */}
        <div ref={stageParallaxRef} className="py-2">
          <m.div
            data-showcase-stage
            drag={prefersReduced ? false : 'x'}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            className="relative mx-auto flex w-full cursor-grab select-none items-center justify-center active:cursor-grabbing"
            style={{
              height: baseStageHeight + (isMobile ? 44 : 70),
              perspective: isMobile ? 1050 : 1300,
              touchAction: 'pan-y',
            }}
          >
            {socialMediaItems.map((project, idx) => {
              const offset = getOffset(idx);
              const abs = Math.abs(offset);
              const isCenter = offset === 0;
              if (abs > maxVisibleOffset) return null;

              // Exact natural aspect math — NEVER stretches, NEVER crops!
              const view = project.views.main;
              const ratio = view.aspectRatio || view.thumbWidth / view.thumbHeight;
              let cardHeight = baseStageHeight;
              let cardWidth = Math.round(cardHeight * ratio);
              if (cardWidth > maxCardWidth) {
                cardWidth = maxCardWidth;
                cardHeight = Math.round(cardWidth / ratio);
              }

              const xShift = offset * -xStep;
              const yArc = abs === 0 ? 0 : abs === 1 ? (isMobile ? 10 : 14) : 30;
              const scale = abs === 0 ? 1 : abs === 1 ? (isMobile ? 0.84 : 0.86) : 0.72;
              const rotateY =
                abs === 0
                  ? 0
                  : abs === 1
                  ? Math.sign(offset) * (isMobile ? 14 : 13)
                  : Math.sign(offset) * 16;
              const opacity = abs === 0 ? 1 : abs === 1 ? (isMobile ? 0.58 : 0.72) : 0.22;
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
                    tilt={isCenter && !isMobile}
                    maxTilt={6}
                    bottomBleed={isCenter}
                    onClick={() => {
                      if (didDragRef.current) return;
                      if (isCenter) {
                        onSelectProject(project, socialMediaItems);
                      } else {
                        selectIndex(idx);
                      }
                    }}
                    ariaLabel={`فتح تصميم Social Media رقم ${idx + 1}`}
                    className={`group h-full w-full rounded-[20px] p-0 transition-shadow duration-300 sm:rounded-[22px] ${
                      isCenter
                        ? 'border-sky-400/35 shadow-[0_28px_72px_-16px_rgba(0,0,0,0.92),0_0_52px_-18px_rgba(59,130,246,0.52)]'
                        : 'shadow-[0_22px_46px_-20px_rgba(0,0,0,0.82)]'
                    }`}
                  >
                    <div className="h-full w-full overflow-hidden rounded-[20px] bg-[#060812] sm:rounded-[22px]">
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

        {/* Minimal Stage Indicator Dots (44px vertical touch target) */}
        <div className="mt-4 flex items-center justify-center gap-1 sm:mt-5 sm:gap-2">
          {socialMediaItems.map((p, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectIndex(idx)}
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
