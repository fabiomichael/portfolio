import type { ReactNode, MouseEvent } from 'react';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  isCoarsePointer,
  isFinePointer,
  isMobileOrTouch,
  prefersReducedMotion,
} from '../utils/pointer';

gsap.registerPlugin(ScrollTrigger);

const GLOW_RADIUS = 620;

const SVG_FILTER_DEFS = (
  <svg
    aria-hidden="true"
    width="0"
    height="0"
    className="pointer-events-none fixed h-0 w-0 overflow-hidden"
  >
    <defs>
      <filter
        id="apple-liquid-refract"
        x="-10%"
        y="-10%"
        width="120%"
        height="120%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.011 0.016"
          numOctaves="2"
          seed="7"
          result="noise"
        />
        <feGaussianBlur in="noise" stdDeviation="2.4" result="smoothNoise" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="smoothNoise"
          scale="9"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>

      <filter id="studio-film-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
  </svg>
);

/**
 * Mount ONCE at the app root.
 * Desktop: full architectural studio canvas, scroll-parallaxed volumetric pools,
 * GPU-composited cursor ambient glow, SVG liquid-glass refraction & film-grain.
 * Mobile (< 768px / coarse pointer): skips heavy SVG feTurbulence/feDisplacementMap
 * filters and filter: blur(...) passes — renders identical soft radial gradients at ~0 GPU cost.
 */
export function StudioAtmosphereFilters() {
  const isMobile = isMobileOrTouch();
  const cursorGlowRef = useRef<HTMLDivElement>(null);
  const poolTopRef = useRef<HTMLDivElement>(null);
  const poolMidRef = useRef<HTMLDivElement>(null);
  const poolBotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile) return;

    const glowEl = cursorGlowRef.current;
    let rafId = 0;
    let resizeTimer = 0;
    let isDesktopPointer =
      !prefersReducedMotion() && isFinePointer() && window.innerWidth >= 768;

    let tx = window.innerWidth * 0.5;
    let ty = window.innerHeight * 0.4;
    let cx = tx;
    let cy = ty;

    const applyGlowTransform = () => {
      if (!glowEl) return;
      glowEl.style.transform = `translate3d(${(cx - GLOW_RADIUS).toFixed(1)}px, ${(cy - GLOW_RADIUS).toFixed(1)}px, 0)`;
    };

    if (glowEl) applyGlowTransform();

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      rafId = 0;
      if (!isDesktopPointer || document.hidden || !glowEl) return;

      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      applyGlowTransform();

      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafId && isDesktopPointer && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!isDesktopPointer || document.hidden) return;
      tx = e.clientX;
      ty = e.clientY;
      scheduleTick();
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) scheduleTick();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        isDesktopPointer =
          !prefersReducedMotion() && isFinePointer() && window.innerWidth >= 768;
        if (!isDesktopPointer) stopLoop();
      }, 160);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Subtle scroll-parallax drift on the 3 volumetric studio light pools (desktop only)
    const ctx = gsap.context(() => {
      if (prefersReducedMotion() || window.innerWidth < 768) return;
      const pools: Array<[HTMLDivElement | null, { x: number; y: number }]> = [
        [poolTopRef.current, { y: 140, x: -50 }],
        [poolMidRef.current, { y: -160, x: 70 }],
        [poolBotRef.current, { y: -120, x: -60 }],
      ];
      for (const [el, delta] of pools) {
        if (!el) continue;
        gsap.to(el, {
          ...delta,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.4,
          },
        });
      }
    });

    return () => {
      stopLoop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ctx.revert();
    };
  }, [isMobile]);

  return (
    <>
      {!isMobile && SVG_FILTER_DEFS}

      {/* Architectural Dark Studio Canvas Layer (strictly z-0 behind content) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#04050A]"
      >
        {/* Whisper-subtle geometric architectural grid + micro-dot blueprint texture */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.032) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.032) 1px, transparent 1px),
              radial-gradient(rgba(165,180,252,0.09) 1px, transparent 1px)
            `,
            backgroundSize: '72px 72px, 72px 72px, 24px 24px',
            maskImage:
              'radial-gradient(ellipse 90% 80% at 50% 45%, #000 18%, rgba(0,0,0,0.45) 65%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 80% at 50% 45%, #000 18%, rgba(0,0,0,0.45) 65%, transparent 100%)',
          }}
        />

        {/* Volumetric Studio Light Pool 1: Deep Sapphire (Top-Left — pure gradient on mobile, blur-[145px] on md+) */}
        <div
          ref={poolTopRef}
          className="absolute -top-32 left-[-18%] h-[460px] w-[460px] rounded-full md:-top-40 md:left-[-10%] md:h-[680px] md:w-[680px] md:blur-[145px]"
          style={{
            background:
              'radial-gradient(circle, rgba(29,78,216,0.16) 0%, rgba(14,165,233,0.05) 42%, transparent 72%)',
          }}
        />

        {/* Volumetric Studio Light Pool 2: Periwinkle-Indigo (Center-Right — pure gradient on mobile, blur-[150px] on md+) */}
        <div
          ref={poolMidRef}
          className="absolute top-[34%] right-[-22%] h-[440px] w-[440px] rounded-full md:top-[32%] md:right-[-12%] md:h-[720px] md:w-[720px] md:blur-[150px]"
          style={{
            background:
              'radial-gradient(circle, rgba(79,70,229,0.14) 0%, rgba(129,140,248,0.05) 44%, transparent 72%)',
          }}
        />

        {/* Volumetric Studio Light Pool 3: Faint Cyan + Indigo (Desktop only) */}
        <div
          ref={poolBotRef}
          className="hidden md:block md:absolute md:-bottom-36 md:left-[18%] md:h-[620px] md:w-[760px] md:rounded-full md:blur-[145px]"
          style={{
            background:
              'radial-gradient(circle, rgba(14,165,233,0.12) 0%, rgba(79,70,229,0.1) 50%, transparent 78%)',
          }}
        />

        {/* GPU-Composited Dark-Cobalt Cursor Ambient Glow (Desktop Fine Pointer Only) */}
        {!isMobile && (
          <div
            ref={cursorGlowRef}
            className="hidden md:block md:absolute md:left-0 md:top-0 will-change-transform"
            style={{
              width: GLOW_RADIUS * 2,
              height: GLOW_RADIUS * 2,
              background:
                'radial-gradient(circle closest-side, rgba(59, 130, 246, 0.09) 0%, rgba(99, 102, 241, 0.04) 40%, transparent 72%)',
            }}
          />
        )}
      </div>

      {/* Whisper-subtle studio film-grain texture (desktop only) */}
      {!isMobile && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] hidden opacity-[0.03] md:block"
          style={{ filter: 'url(#studio-film-grain)' }}
        />
      )}
    </>
  );
}

interface LiquidGlassProps {
  children: ReactNode;
  className?: string;
  refract?: boolean;
  interactiveSheen?: boolean;
}

export function LiquidGlass({
  children,
  className = '',
  refract = true,
  interactiveSheen = true,
}: LiquidGlassProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mobile = isMobileOrTouch();

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (mobile || !interactiveSheen || !ref.current || isCoarsePointer()) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--gx', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--gy', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={!mobile && interactiveSheen ? handleMouseMove : undefined}
      className={`liquid-glass overflow-hidden ${className}`}
    >
      {!mobile && refract && <span aria-hidden="true" className="liquid-glass-refract" />}
      {!mobile && interactiveSheen && <span aria-hidden="true" className="liquid-glass-sheen" />}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
