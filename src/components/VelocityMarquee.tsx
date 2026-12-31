import { useEffect, useRef, useState } from 'react';
import { m, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import { isMobileOrTouch } from '../utils/pointer';

interface MarqueeToken {
  text: string;
  style: 'stroke-en' | 'solid-en' | 'solid-ar' | 'accent-en';
}

const TOKENS: MarqueeToken[] = [
  { text: 'GRAPHIC DESIGNER', style: 'stroke-en' },
  { text: 'أغلفة مذكرات وكتب', style: 'solid-ar' },
  { text: 'SOCIAL MEDIA', style: 'accent-en' },
  { text: 'شغل طباعة وسوشيال', style: 'solid-ar' },
  { text: 'YOUTUBE THUMBNAILS', style: 'stroke-en' },
  { text: 'CMYK PRINT', style: 'solid-en' },
  { text: 'هوية بصرية كاملة', style: 'solid-ar' },
  { text: 'FACEBOOK BRANDING', style: 'accent-en' },
];

const REPEAT_GROUPS = ['a', 'b', 'c', 'd'];

function renderGroup(groupKey: string) {
  return (
    <div
      key={groupKey}
      className="flex shrink-0 items-center"
      style={{
        gap: 'clamp(1.25rem, 3vw, 2.75rem)',
        paddingInline: 'clamp(0.75rem, 1.5vw, 1.5rem)',
      }}
    >
      {TOKENS.map((token, idx) => (
        <div
          key={`${groupKey}-${idx}`}
          className="flex items-center"
          style={{
            gap: 'clamp(1.25rem, 3vw, 2.75rem)',
            fontSize: 'clamp(0.9rem, 1.5vw, 1.4rem)',
            lineHeight: 1.25,
          }}
        >
          {token.style === 'stroke-en' && (
            <span className="font-en-display text-stroke-studio font-bold uppercase tracking-[-0.02em]">
              {token.text}
            </span>
          )}
          {token.style === 'solid-en' && (
            <span className="font-en-display font-semibold uppercase tracking-[0.04em] text-slate-300">
              {token.text}
            </span>
          )}
          {token.style === 'accent-en' && (
            <span className="font-en-display font-bold uppercase tracking-[-0.01em] text-cyan-300">
              {token.text}
            </span>
          )}
          {token.style === 'solid-ar' && (
            <span dir="rtl" className="font-ar-display text-slate-100">
              {token.text}
            </span>
          )}
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80 shadow-[0_0_10px_#22D3EE]"
          />
        </div>
      ))}
    </div>
  );
}

const STATIC_MARQUEE_CONTENT = REPEAT_GROUPS.map((key) => renderGroup(key));

function DesktopVelocityMarquee() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [-120, -680]);
  const smoothX = useSpring(rawX, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
    restDelta: 0.05,
  });

  return (
    <div
      ref={sectionRef}
      data-velocity-marquee
      dir="ltr"
      aria-hidden="true"
      className="relative z-10 overflow-x-clip border-y border-white/[0.08] bg-[#060914]/82 md:bg-[#060914]/70 md:backdrop-blur-md"
      style={{ paddingBlock: 'clamp(0.75rem, 1.2vw, 1.15rem)' }}
    >
      <m.div
        style={{ x: prefersReduced ? -120 : smoothX }}
        className="flex w-max items-center will-change-transform"
      >
        {STATIC_MARQUEE_CONTENT}
      </m.div>
    </div>
  );
}

function MobileCssMarquee() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let inView = false;
    const sync = () => setPaused(!inView || document.hidden);
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div
      ref={sectionRef}
      data-velocity-marquee
      data-marquee-paused={paused ? 'true' : 'false'}
      dir="ltr"
      aria-hidden="true"
      className="relative z-10 overflow-x-clip border-y border-white/[0.08] bg-[#060914]/92"
      style={{ paddingBlock: 'clamp(0.75rem, 1.2vw, 1.15rem)' }}
    >
      <div className="mobile-marquee-track flex w-max items-center">
        {STATIC_MARQUEE_CONTENT}
      </div>
    </div>
  );
}

export function VelocityMarquee() {
  return isMobileOrTouch() ? <MobileCssMarquee /> : <DesktopVelocityMarquee />;
}
