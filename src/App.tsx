import {
  Suspense,
  lazy,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CategoryKey, PortfolioProject } from './types/portfolio';
import { isMobileOrTouch, prefersReducedMotion } from './utils/pointer';
import { StudioAtmosphereFilters } from './components/LiquidGlass';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { VelocityMarquee } from './components/VelocityMarquee';
import type { GalleryFilterKey } from './components/Gallery';

const importBelowFold = () => import('./components/BelowFoldSections');

const BelowFoldSections = lazy(() =>
  importBelowFold().then((m) => ({
    default: m.BelowFoldSections,
  }))
);

const Lightbox = lazy(() =>
  import('./components/Lightbox').then((m) => ({ default: m.Lightbox }))
);

gsap.registerPlugin(ScrollTrigger);

interface PendingScroll {
  id: string;
  offset?: number;
  duration?: number;
}

export default function App() {
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const [hasOpenedLightbox, setHasOpenedLightbox] = useState(false);
  const [lightboxList, setLightboxList] = useState<PortfolioProject[]>([]);
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilterKey>('social-media');
  const [shouldLoadBelowFold, setShouldLoadBelowFold] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.location.hash && window.location.hash !== '#hero') || window.scrollY > 20
      : false
  );
  const lenisRef = useRef<Lenis | null>(null);
  const belowFoldSentinelRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef<PendingScroll | null>(null);

  const performScrollToSection = useCallback(({ id, offset, duration }: PendingScroll) => {
    const el = document.getElementById(id);
    if (!el) return false;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        ...(offset !== undefined ? { offset } : {}),
        duration: duration ?? (offset !== undefined ? 1.15 : 1.05),
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return true;
  }, []);

  const handleBelowFoldReady = useCallback(() => {
    lenisRef.current?.resize();
    const pending = pendingScrollRef.current;
    if (!pending) return;
    if (performScrollToSection(pending)) {
      pendingScrollRef.current = null;
    }
  }, [performScrollToSection]);

  const handleNavigateToSection = useCallback(
    (sectionId: string, offset?: number, duration?: number) => {
      if (window.location.hash !== `#${sectionId}`) {
        window.history.replaceState(null, '', `#${sectionId}`);
      }
      const target: PendingScroll = { id: sectionId, offset, duration };
      if (!performScrollToSection(target)) {
        pendingScrollRef.current = target;
        setShouldLoadBelowFold(true);
      }
    },
    [performScrollToSection]
  );

  // Two-stage zero-freeze loading:
  // 1) Silently prefetch the BelowFoldSections JS chunk during idle time (zero DOM/image cost on initial paint).
  // 2) Mount interruptibly via startTransition on first user interaction (touch/wheel/scroll/key) so it is
  //    already rendered before the user scrolls down — zero mid-scroll freeze AND minimal initial payload.
  useEffect(() => {
    if (shouldLoadBelowFold) return;

    let idleId = 0;
    let fallbackTimer = 0;

    const prefetchOnly = () => {
      void importBelowFold();
    };

    const wake = () => {
      startTransition(() => setShouldLoadBelowFold(true));
    };

    const scheduleIdlePrefetch = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(prefetchOnly, { timeout: 1500 });
      } else {
        fallbackTimer = window.setTimeout(prefetchOnly, 1000);
      }
    };

    const onScroll = () => {
      if (window.scrollY > 5) wake();
    };
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash && hash !== 'hero') {
        pendingScrollRef.current = { id: hash };
        wake();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) wake();
      },
      { rootMargin: '0px' }
    );
    if (belowFoldSentinelRef.current) {
      observer.observe(belowFoldSentinelRef.current);
    }

    if (document.readyState === 'complete') {
      scheduleIdlePrefetch();
    } else {
      window.addEventListener('load', scheduleIdlePrefetch, { once: true });
    }

    window.addEventListener('touchstart', wake, { passive: true, once: true });
    window.addEventListener('wheel', wake, { passive: true, once: true });
    window.addEventListener('pointerdown', wake, { passive: true, once: true });
    window.addEventListener('keydown', wake, { passive: true, once: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHashChange);
    return () => {
      observer.disconnect();
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('load', scheduleIdlePrefetch);
      window.removeEventListener('touchstart', wake);
      window.removeEventListener('wheel', wake);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [shouldLoadBelowFold]);

  useEffect(() => {
    let alive = true;
    const isTouchOrMobile = isMobileOrTouch();

    // Keep native 60fps iOS/Android touch momentum scrolling on mobile & touch devices
    if (prefersReducedMotion() || isTouchOrMobile) {
      return () => {
        alive = false;
      };
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (alive) ScrollTrigger.refresh();
      });
    }

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
      anchors: false,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      if (!document.hidden) lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      alive = false;
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (activeProject) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [activeProject]);

  const handleOpenProject = useCallback(
    (project: PortfolioProject, list: PortfolioProject[]) => {
      setHasOpenedLightbox(true);
      setLightboxList(list);
      setActiveProject(project);
    },
    []
  );

  const handleSelectDiscipline = useCallback(
    (category: CategoryKey) => {
      setGalleryFilter(category);
      handleNavigateToSection('gallery', -72, 1.15);
    },
    [handleNavigateToSection]
  );

  const handleScrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.25 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="relative min-h-screen bg-[#04050A] text-[#F8FAFC]">
          <StudioAtmosphereFilters />
          <Header
            onNavigateToSection={handleNavigateToSection}
            onScrollToTop={handleScrollToTop}
            enableLayoutMotion={shouldLoadBelowFold}
          />

          <main className="relative z-10">
            <Hero
              onSelectDiscipline={handleSelectDiscipline}
              onNavigateToSection={handleNavigateToSection}
            />
            <VelocityMarquee />

            <div ref={belowFoldSentinelRef} className="w-full">
              {shouldLoadBelowFold ? (
                <Suspense fallback={<div aria-hidden="true" className="min-h-[6340px]" />}>
                  <BelowFoldSections
                    galleryFilter={galleryFilter}
                    onFilterChange={setGalleryFilter}
                    onSelectDiscipline={handleSelectDiscipline}
                    onSelectProject={handleOpenProject}
                    onNavigateToSection={handleNavigateToSection}
                    onScrollToTop={handleScrollToTop}
                    onReady={handleBelowFoldReady}
                  />
                </Suspense>
              ) : (
                <div aria-hidden="true" className="min-h-[6340px]" />
              )}
            </div>
          </main>

          {hasOpenedLightbox && (
            <Suspense fallback={null}>
              <Lightbox
                project={activeProject}
                projectList={lightboxList}
                onClose={() => setActiveProject(null)}
                onNavigate={(next) => setActiveProject(next)}
              />
            </Suspense>
          )}
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
