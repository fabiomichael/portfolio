import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isFinePointer, isMobileOrTouch, prefersReducedMotion } from '../utils/pointer';

gsap.registerPlugin(ScrollTrigger);

type FlutedGlassVariant = 'hero' | 'vault' | 'cta';

interface FlutedGlassBackdropProps {
  variant?: FlutedGlassVariant;
  className?: string;
}

// Compact row of vertical dark smoked glass flutes (Desktop only)
const FLUTE_INDICES = Array.from({ length: 16 }, (_, i) => i);

const VAULT_MASK_STYLE = {
  maskImage:
    'linear-gradient(to right, #000 0%, #000 32%, rgba(0,0,0,0.4) 64%, transparent 100%), linear-gradient(to bottom, #000 0%, #000 42%, rgba(0,0,0,0.35) 72%, transparent 100%)',
  maskComposite: 'intersect' as const,
  WebkitMaskImage:
    'linear-gradient(to right, #000 0%, #000 32%, rgba(0,0,0,0.4) 64%, transparent 100%), linear-gradient(to bottom, #000 0%, #000 42%, rgba(0,0,0,0.35) 72%, transparent 100%)',
  WebkitMaskComposite: 'source-in' as const,
};

const RIGHT_MASK_STYLE = {
  maskImage:
    'linear-gradient(to left, #000 0%, #000 34%, rgba(0,0,0,0.42) 66%, transparent 100%), linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.35) 74%, transparent 100%)',
  maskComposite: 'intersect' as const,
  WebkitMaskImage:
    'linear-gradient(to left, #000 0%, #000 34%, rgba(0,0,0,0.42) 66%, transparent 100%), linear-gradient(to bottom, #000 0%, #000 44%, rgba(0,0,0,0.35) 74%, transparent 100%)',
  WebkitMaskComposite: 'source-in' as const,
};

const FLUTE_ITEM_STYLE = {
  boxShadow: 'inset 1px 0 0 rgba(255, 255, 255, 0.06)',
  background:
    'linear-gradient(90deg, rgba(255,255,255,0.035) 0%, rgba(15,23,42,0.22) 36%, rgba(15,23,42,0.22) 78%, rgba(2,6,23,0.38) 100%)',
};

const MOBILE_FLUTE_GRADIENT =
  'repeating-linear-gradient(90deg, rgba(255,255,255,0.055) 0px, rgba(255,255,255,0.055) 1px, rgba(15,23,42,0.22) 11px, rgba(15,23,42,0.22) 23px, rgba(2,6,23,0.36) 30px)';

const FLUTE_ROW = (
  <div className="relative flex h-full w-full flex-nowrap">
    {FLUTE_INDICES.map((i) => (
      <div
        key={i}
        className="h-full w-[30px] shrink-0 md:backdrop-blur-[14px]"
        style={FLUTE_ITEM_STYLE}
      />
    ))}
  </div>
);

/**
 * Restrained Dark Smoked Architectural Fluted Glass
 * - Desktop: 16 blurred architectural flutes + smooth cursor/scroll sheen (paused off-screen & when hidden).
 * - Mobile (< 768px / coarse pointer): zero JS loops/observers/ScrollTrigger; renders a single
 *   ultra-lightweight CSS repeating-linear-gradient matching the dark smoked fluted look at ~0 GPU cost.
 */
export function FlutedGlassBackdrop({
  variant = 'hero',
  className = '',
}: FlutedGlassBackdropProps) {
  const isMobile = isMobileOrTouch();
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile) return;
    const wrapEl = wrapRef.current;
    const sheenEl = sheenRef.current;
    if (!wrapEl || !sheenEl) return;

    let rafId = 0;
    let resizeTimer = 0;
    let isVisible = true;
    let isActiveViewport =
      !prefersReducedMotion() && isFinePointer() && window.innerWidth >= 768;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let scrollShiftY = 0;
    let lastAppliedY = 0;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      rafId = 0;
      if (!isActiveViewport || !isVisible || document.hidden) return;

      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      const targetY = cy + scrollShiftY;
      sheenEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
      lastAppliedY = targetY;

      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId && isActiveViewport && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!isActiveViewport || !isVisible || document.hidden) return;
      tx = ((e.clientX / window.innerWidth) * 2 - 1) * 24;
      ty = ((e.clientY / window.innerHeight) * 2 - 1) * 14;
      scheduleTick();
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else scheduleTick();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        isActiveViewport =
          !prefersReducedMotion() && isFinePointer() && window.innerWidth >= 768;
        if (!isActiveViewport) stopLoop();
      }, 160);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (!isVisible) stopLoop();
        else scheduleTick();
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(wrapEl);

    const ctx = gsap.context(() => {
      if (!isActiveViewport) return;
      ScrollTrigger.create({
        trigger: wrapEl,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollShiftY = (self.progress - 0.5) * 32;
          if (Math.abs(cy + scrollShiftY - lastAppliedY) > 0.05) {
            scheduleTick();
          }
        },
      });
    });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stopLoop();
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ctx.revert();
    };
  }, [isMobile]);

  const isHero = variant === 'hero';
  const isVault = variant === 'vault';

  const containerClass = isVault ? 'top-0 left-0 z-0' : 'top-0 right-0 z-[1]';
  const containerDimensions = isHero
    ? { width: 'clamp(160px, 28vw, 420px)', height: 'clamp(180px, 26vw, 340px)' }
    : isVault
    ? { width: 'clamp(150px, 26vw, 380px)', height: 'clamp(160px, 24vw, 300px)' }
    : { width: 'clamp(150px, 32%, 380px)', height: 'clamp(150px, 22vw, 240px)' };

  const sheenBg = isVault
    ? 'radial-gradient(ellipse 68% 68% at 12% 10%, rgba(59, 130, 246, 0.20) 0%, rgba(37, 99, 235, 0.08) 44%, transparent 78%)'
    : 'radial-gradient(ellipse 68% 68% at 90% 8%, rgba(59, 130, 246, 0.20) 0%, rgba(37, 99, 235, 0.08) 44%, transparent 78%)';

  if (isMobile) {
    return (
      <div
        aria-hidden="true"
        dir="ltr"
        className={`pointer-events-none absolute overflow-hidden ${containerClass} ${className}`}
        style={{
          opacity: isHero ? 0.85 : 0.22,
          ...containerDimensions,
          backgroundImage: `${MOBILE_FLUTE_GRADIENT}, ${sheenBg}`,
          ...(isVault ? VAULT_MASK_STYLE : RIGHT_MASK_STYLE),
        }}
      />
    );
  }

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      dir="ltr"
      className={`pointer-events-none absolute overflow-hidden ${containerClass} ${className}`}
      style={{
        opacity: isHero ? 0.92 : 0.24,
        ...containerDimensions,
        ...(isVault ? VAULT_MASK_STYLE : RIGHT_MASK_STYLE),
      }}
    >
      {/* LAYER 1 (BEHIND): Single Ultra-Subtle Monochrome Cool-Cobalt Sheen */}
      <div
        ref={sheenRef}
        className="absolute -inset-12 will-change-transform"
        style={{ background: sheenBg }}
      />

      {/* LAYER 2 (FRONT): Dark Smoked Architectural Glass Flutes */}
      {FLUTE_ROW}
    </div>
  );
}
