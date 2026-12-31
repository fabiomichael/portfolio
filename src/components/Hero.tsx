import { useRef, type MouseEvent } from 'react';
import {
  m,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowDown, ArrowUpLeft } from 'lucide-react';
import type { CategoryKey } from '../types/portfolio';
import { siteConfig, assetUrl, buildWhatsAppUrl } from '../config/siteConfig';
import { LiquidGlass } from './LiquidGlass';
import { MagneticButton } from './MagneticButton';
import { FlutedGlassBackdrop } from './FlutedGlassBackdrop';
import { TypoBadge3D } from './TypoBadge3D';
import { HandDrawnStroke, RollText } from './KineticType';
import { isFinePointer, isMobileOrTouch } from '../utils/pointer';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onSelectDiscipline: (category: CategoryKey) => void;
  onNavigateToSection?: (sectionId: string) => void;
}

const HERO_DISCIPLINES: Array<{
  num: string;
  label: string;
  mobileLabel: string;
  category: CategoryKey;
}> = [
  { num: '01', label: 'Book Covers', mobileLabel: 'Book Covers', category: 'book-covers' },
  { num: '02', label: 'Social Media', mobileLabel: 'Social Media', category: 'social-media' },
  { num: '03', label: 'YouTube Thumbnails', mobileLabel: 'Thumbnails', category: 'thumbnails' },
  { num: '04', label: 'Facebook Branding', mobileLabel: 'FB Branding', category: 'social-branding' },
];

export function Hero({ onSelectDiscipline, onNavigateToSection }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = isMobileOrTouch();
  const heroEase = [0.23, 1, 0.32, 1] as const;

  // Gentle cursor parallax for the floating Ps keycap in upper-left outer void (Desktop only)
  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const psX = useSpring(useTransform(ptrX, [-1, 1], [-12, 12]), { stiffness: 120, damping: 22 });
  const psY = useSpring(useTransform(ptrY, [-1, 1], [-10, 10]), { stiffness: 120, damping: 22 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (isMobile || prefersReduced || !heroRef.current || !isFinePointer()) return;
    const rect = heroRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width;
    ptrX.set(normX * 2 - 1);
    ptrY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
    if (sheenRef.current) {
      // Map cursor X smoothly across the chrome diagonal light sweep
      const sweepPos = 155 - normX * 210;
      sheenRef.current.style.setProperty('--sheen-x', `${sweepPos.toFixed(1)}%`);
    }
  };

  useGSAP(
    () => {
      if (isMobile || prefersReduced || !heroRef.current || !watermarkRef.current) return;
      gsap.to(watermarkRef.current, {
        x: -70,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    },
    { scope: heroRef, dependencies: [isMobile, prefersReduced] }
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        ptrX.set(0);
        ptrY.set(0);
      }}
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip"
    >
      {/* =====================================================================
          WHISPER-SUBTLE HOLLOW BACKGROUND WATERMARK ("PORTFOLIO", opacity 0.03, z-0)
          ===================================================================== */}
      <div
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute inset-x-0 top-[24%] z-0 select-none overflow-hidden opacity-[0.035]"
      >
        <div
          ref={watermarkRef}
          className="font-en-display whitespace-nowrap text-center font-bold uppercase tracking-[-0.04em] text-stroke-studio"
          style={{ fontSize: 'clamp(5rem, 16vw, 17rem)', lineHeight: 0.9 }}
        >
          PORTFOLIO
        </div>
      </div>

      {/* =====================================================================
          ARCHITECTURAL FLUTED / RIBBED GLASS LIGHT PANEL (Top-Right, z-[1])
          Frames upper-right sky behind typography, honoring image_2ea51d.png
          ===================================================================== */}
      <FlutedGlassBackdrop variant="hero" />

      {/* Soft Wide Cobalt-Indigo Studio Bridge Glow (pure soft gradient on mobile, blur-[150px] on md+) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute left-[28%] top-[48%] h-[640px] w-[740px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 md:blur-[150px]"
          style={{
            background:
              'radial-gradient(circle, rgba(37,99,235,0.22) 0%, rgba(79,70,229,0.10) 44%, transparent 74%)',
          }}
        />
      </div>

      {/* =====================================================================
          LUXURY MINIMAL ART-DIRECTOR DETAILS PINNED TO REAL OUTER VIEWPORT EDGES
          ===================================================================== */}
      <div
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none hidden 2xl:block"
      >
        {/* Lower-Left Subtle Pulsing SCROLL Indicator Anchored to Real Outer Edge */}
        <div className="absolute bottom-[112px] left-3 z-20 flex flex-col items-center gap-2">
          <span className="font-en-ui text-[9px] font-bold uppercase tracking-[0.26em] text-white/35">
            SCROLL
          </span>
          <span className="h-6 w-[1px] animate-pulse bg-gradient-to-b from-cyan-300/60 to-transparent" />
        </div>

        {/* Print-Studio Registration Crosshairs '+' in True Outer Corners */}
        <span className="font-en-ui absolute left-5 top-24 z-20 text-[12px] leading-none text-white/20">
          +
        </span>
        <span className="font-en-ui absolute right-5 top-24 z-20 text-[12px] leading-none text-white/20">
          +
        </span>
        <span className="font-en-ui absolute right-5 bottom-[118px] z-20 text-[12px] leading-none text-white/20">
          +
        </span>

        {/* Floating Frosted-Glass 'Ps' Keycap in Upper-Left Outer Edge */}
        <m.div
          style={prefersReduced ? undefined : { x: psX, y: psY }}
          className="float-slow-a absolute left-10 top-[17%] z-20"
        >
          <div className="glass-keycap-3d flex h-[44px] w-[44px] -rotate-6 items-center justify-center rounded-[13px]">
            <span className="font-en-display text-[17px] font-bold tracking-tight text-white">
              Ps
            </span>
          </div>
        </m.div>
      </div>

      {/* =====================================================================
          UNIFIED WIDESCREEN FLUID HERO STAGE (max-w-[1720px])
          - < 1024px: Centered vertical stack (BIG Portrait -> Text -> CTAs)
          - >= 1024px: Expansive 12-col grid (6-col RTL text | 6-col Commanding Portrait)
          ===================================================================== */}
      <div
        className="studio-container relative z-20 flex flex-1 items-center"
        style={{
          paddingTop: 'max(4.75rem, calc(env(safe-area-inset-top, 0px) + 4.25rem))',
          paddingBottom: 'clamp(1.25rem, 2.5vw, 2.25rem)',
        }}
      >
        <div
          className="flex w-full flex-col items-center lg:grid lg:grid-cols-12 lg:items-center"
          style={{ gap: 'clamp(1.25rem, 3.2vw, 3.75rem)' }}
        >
          {/* =================================================================
              SEAMLESS COMMANDING PORTRAIT COLUMN
              Mobile: min(92vw, 420px) | Tablet: clamp(380px, 60vw, 560px) | Desktop: clamp(440px, 44vw, 700px)
              Pure CSS 4-sided #04050A edge-fade overlays + soft radial darkroom surround (ZERO mask-composite!)
              ================================================================= */}
          <m.div
            initial={prefersReduced ? false : { opacity: 0.01, scale: isMobile ? 0.99 : 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: isMobile ? 0.38 : 0.7, ease: heroEase }}
            className="hero-portrait-stage pointer-events-none relative order-1 flex shrink-0 select-none items-center justify-center lg:order-2 lg:col-span-6 lg:justify-self-center"
          >
            {/* ONE Restrained Cobalt Ambient Rim Halo Behind Portrait (pure radial gradient on mobile, blur(80px) on md+) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[8%] -z-10 rounded-full md:blur-[80px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(37, 99, 235, 0.2) 0%, rgba(37, 99, 235, 0.07) 48%, transparent 74%)',
              }}
            />

            {/* Grounded Portrait Image — Two Nested Linear Alpha Masks (True Transparency, ZERO opaque overlays, ZERO floating circle!) */}
            <div
              className="relative z-10 h-full w-full overflow-hidden border-0 bg-transparent shadow-none"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
              }}
            >
              <div
                className="h-full w-full border-0 bg-transparent shadow-none"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 14%, black 66%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 14%, black 66%, transparent 100%)',
                }}
              >
                <img
                  src={assetUrl('profile.webp')}
                  srcSet={`${assetUrl('profile-480.webp')} 480w, ${assetUrl('profile-720.webp')} 720w, ${assetUrl('profile.webp')} 1200w`}
                  sizes="(min-width: 1024px) 44vw, (min-width: 640px) 60vw, 92vw"
                  alt="فابيو مايكل — Fabio Michael Graphic Designer"
                  width={1200}
                  height={1200}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  data-hero-portrait
                  className="hero-portrait-seamless-img block"
                />
              </div>
            </div>
          </m.div>

          {/* =================================================================
              EDITORIAL TYPOGRAPHY COLUMN
              - < 1024px: Strictly centered axis (items-center text-center)
              - >= 1024px: Expansive 6-col RTL Right-aligned editorial lead
              ================================================================= */}
          <div className="order-2 flex w-full flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-right">
            {/* Satin-Platinum & Ice-Glass Studio H1 (clamp(3.4rem, 8vw, 7rem)) */}
            <m.div
              initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 10 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.38 : 0.65, ease: heroEase }}
              className="group/platinum relative inline-block max-w-full"
            >
              {/* Tiny Crisp 4-Point Sparkle Accenting Top Edge */}
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="pointer-events-none absolute -top-1 -left-4 h-4 w-4 text-[#C7D2FE] opacity-90 sm:-left-6 sm:h-5 sm:w-5"
              >
                <path
                  d="M12 1C12.8 7.5 15.2 9.9 21.8 10.7C15.2 11.5 12.8 13.9 12 20.4C11.2 13.9 8.8 11.5 2.2 10.7C8.8 9.9 11.2 7.5 12 1Z"
                  fill="currentColor"
                />
              </svg>

              {/* Main Satin-Platinum & Ice-Glass H1 (clamp(3.8rem, 8.8vw, 7.6rem)) */}
              <h1
                lang="ar"
                dir="rtl"
                className="font-ar-display hero-platinum-name relative z-10 inline-block whitespace-nowrap"
                style={{
                  fontSize: 'var(--type-hero-name)',
                  lineHeight: 1.12,
                  paddingBlock: '0.1em',
                }}
              >
                {siteConfig.name}
              </h1>

              {/* Diagonal Glass Specular Shimmer */}
              <span
                ref={sheenRef}
                aria-hidden="true"
                lang="ar"
                dir="rtl"
                className="font-ar-display hero-platinum-sheen pointer-events-none absolute inset-0 z-20 select-none whitespace-nowrap opacity-0 group-hover/platinum:opacity-90"
                style={{
                  fontSize: 'var(--type-hero-name)',
                  lineHeight: 1.12,
                  paddingBlock: '0.1em',
                }}
              >
                {siteConfig.name}
              </span>
            </m.div>

            {/* Sleek Bilingual Pairing: FABIO MICHAEL + Hairline Accent Rule */}
            <m.div
              dir="ltr"
              initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 8 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.36 : 0.56, delay: isMobile ? 0.04 : 0.09, ease: heroEase }}
              className="mt-1.5 flex items-center justify-center gap-3.5 lg:justify-start"
            >
              <span
                aria-hidden="true"
                className="h-[1px] w-7 bg-gradient-to-r from-transparent to-[#93C5FD]/65 lg:hidden"
              />
              <span
                className="font-en-display font-semibold uppercase text-[#CBD5E1]"
                style={{
                  fontSize: 'clamp(0.95rem, 1.45vw, 1.45rem)',
                  letterSpacing: '0.34em',
                  marginRight: '-0.34em',
                }}
              >
                {siteConfig.nameEn}
              </span>
              <span
                aria-hidden="true"
                className="h-[1px] w-7 bg-gradient-to-l from-transparent to-[#93C5FD]/65 lg:w-14 lg:bg-gradient-to-r lg:from-[#93C5FD]/65 lg:to-transparent"
              />
            </m.div>

            {/* English Headline (clamp(1.25rem, 2.6vw, 2.4rem)) + Locked Creative Sticker */}
            <m.div
              dir="ltr"
              initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 8 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.38 : 0.58, delay: isMobile ? 0.06 : 0.14, ease: heroEase }}
              className="mt-3 flex max-w-full flex-wrap items-baseline justify-center gap-x-[clamp(0.65rem,1.4vw,1.25rem)] gap-y-2 lg:justify-start"
              style={{ fontSize: 'var(--type-en-headline)', lineHeight: 1.15 }}
            >
              {/* Relative Wrapper Locking Creative Sticker via fluid clearance right above GRAPHIC DESIGNER */}
              <span
                data-creative-anchor
                className="relative inline-block"
                style={{ paddingTop: 'clamp(2.45rem, 3.2vw, 3.2rem)' }}
              >
                <span
                  data-creative-sticker
                  className="pointer-events-none absolute left-[-0.14em] top-0 z-20"
                >
                  <TypoBadge3D label="Creative" immediate delay={0.22} rotateDeg={-6} />
                </span>
                <span className="font-en-display inline-block whitespace-nowrap bg-gradient-to-b from-[#FFFFFF] via-[#E8EDFF] to-[#C7D2FE] bg-clip-text font-bold uppercase tracking-[-0.02em] text-transparent">
                  GRAPHIC DESIGNER
                </span>
              </span>

              <span className="relative inline-block pb-[0.35em]">
                <span
                  className="font-en-script inline-block -rotate-2 whitespace-nowrap bg-gradient-to-r from-[#22D3EE] via-[#818CF8] to-[#A78BFA] bg-clip-text font-bold text-transparent md:drop-shadow-[0_0_24px_rgba(129,140,248,0.38)]"
                  style={{ fontSize: '1.14em', lineHeight: 1.15 }}
                >
                  Bold Visuals
                </span>
                <HandDrawnStroke
                  variant="double-underline"
                  immediate
                  delay={0.35}
                  color="#22D3EE"
                  secondaryColor="#818CF8"
                  className="absolute bottom-0 left-0 h-[0.55em] w-full"
                />
              </span>
            </m.div>

            {/* Fluid Arabic Subtitle (Clean Natural Egyptian Arabic — ZERO transliteration!) */}
            <m.p
              initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 8 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.38 : 0.62, delay: isMobile ? 0.08 : 0.22, ease: heroEase }}
              className="font-ar-body mt-3.5 max-w-[60ch] font-medium text-[#E2E8F0]"
              style={{ fontSize: 'var(--type-hero-sub)', lineHeight: 1.65 }}
            >
              أغلفة مذكرات وكتب، بوستات وإعلانات سوشيال ميديا، وثامبنيلز يوتيوب — شغل نظيف بيفرض نفسه.
            </m.p>

            {/* Distinct Short Natural Hand-Note + Curved Arrow Pointing to CTAs */}
            <m.div
              initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 8 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.36 : 0.55, delay: isMobile ? 0.1 : 0.28, ease: heroEase }}
              className="mt-3 flex items-center justify-center gap-2 lg:justify-start"
            >
              <span
                className="font-ar-body inline-block -rotate-2 font-semibold text-[#38BDF8]"
                style={{ fontSize: 'clamp(0.92rem, 1.2vw, 1.15rem)' }}
              >
                تفاصيل مظبوطة للطباعة والسوشيال.
              </span>
              <HandDrawnStroke
                variant="arrow-down-left"
                immediate
                delay={0.48}
                color="#38BDF8"
                className="h-7 w-9 shrink-0 translate-y-1.5 sm:h-8 sm:w-10"
              />
            </m.div>

            {/* Primary Magnetic WhatsApp CTA + Secondary Glass Explore CTA (clamp(0.95rem, 1.1vw, 1.12rem); min-h 48px) */}
            <m.div
              initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 10 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.4 : 0.64, delay: isMobile ? 0.12 : 0.32, ease: heroEase }}
              className="mt-5 grid w-full max-w-[460px] grid-cols-2 items-center gap-2.5 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-4 lg:justify-start"
            >
              <LiquidGlass className="w-full rounded-full p-1 sm:w-auto">
                <MagneticButton
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="roll-trigger cta-beam-sweep font-ar-body relative min-h-[48px] w-full overflow-hidden whitespace-nowrap bg-gradient-to-l from-[#2563EB] via-[#4F46E5] to-[#0EA5E9] px-[clamp(0.75rem,1.9vw,2rem)] py-3 text-[clamp(0.95rem,1.1vw,1.12rem)] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.48),0_16px_40px_-8px_rgba(59,130,246,0.85)] hover:brightness-110 sm:w-auto"
                >
                  <RollText>ابعتلي على واتساب</RollText>
                  <ArrowUpLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                </MagneticButton>
              </LiquidGlass>

              <a
                href="#vault"
                onClick={(e) => {
                  if (onNavigateToSection) {
                    e.preventDefault();
                    onNavigateToSection('vault');
                  }
                }}
                className="roll-trigger press-tactile font-ar-body liquid-glass inline-flex min-h-[56px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-[clamp(0.75rem,1.9vw,2rem)] py-3 text-[clamp(0.95rem,1.1vw,1.12rem)] font-semibold text-slate-100 hover:border-indigo-300/50 sm:w-auto sm:gap-2"
              >
                <RollText>شوف الشغل</RollText>
                <ArrowDown className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              </a>
            </m.div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          LUMINOUS APPLE LIQUID GLASS BOTTOM DISCIPLINE DOCK
          ===================================================================== */}
      <div className="studio-container relative z-30 pb-5 sm:pb-8">
        <m.div
          initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 10 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: isMobile ? 0.38 : 0.56, delay: isMobile ? 0.12 : 0.24, ease: heroEase }}
        >
          <LiquidGlass className="rounded-[22px] border-indigo-300/25 shadow-[inset_0_1px_0_rgba(224,231,255,0.45),inset_0_-1px_0_rgba(129,140,248,0.3),0_26px_54px_-20px_rgba(0,0,0,0.88)] sm:rounded-[26px]">
            <div
              dir="ltr"
              className="grid grid-cols-2 gap-2 p-2 lg:grid-cols-4 lg:gap-2.5 lg:p-2.5 xl:gap-3 xl:p-3"
            >
              {HERO_DISCIPLINES.map((item) => (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onSelectDiscipline(item.category)}
                  className="press-tactile font-en-ui group relative flex min-h-[46px] items-center justify-between gap-1.5 overflow-hidden rounded-[14px] border border-indigo-200/18 bg-gradient-to-b from-white/[0.08] via-indigo-500/[0.05] to-white/[0.02] px-[clamp(0.6rem,1.05vw,1rem)] py-2.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-250 hover:border-indigo-300/55 hover:from-indigo-400/20 hover:via-blue-500/14 hover:to-cyan-400/10 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_12px_28px_-10px_rgba(99,102,241,0.65)] lg:min-h-[50px] lg:rounded-[18px] lg:py-3"
                >
                  <span className="flex min-w-0 items-center gap-[clamp(0.35rem,0.65vw,0.625rem)]">
                    <span className="tabular-nums shrink-0 text-[11px] font-bold text-[#818CF8] transition-colors group-hover:text-cyan-300 lg:text-[12px]">
                      {item.num}
                    </span>
                    <span className="truncate text-[12px] font-bold tracking-wide text-slate-100 transition-colors group-hover:text-white sm:hidden">
                      {item.mobileLabel}
                    </span>
                    <span className="hidden whitespace-nowrap text-[clamp(0.75rem,0.92vw,0.88rem)] font-bold tracking-wide text-slate-100 transition-colors group-hover:text-white sm:inline">
                      {item.label}
                    </span>
                  </span>
                  <ArrowDown
                    className="h-3.5 w-3.5 shrink-0 text-indigo-300/80 transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-cyan-300"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </LiquidGlass>
        </m.div>
      </div>
    </section>
  );
}
