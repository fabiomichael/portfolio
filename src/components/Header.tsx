import { useEffect, useState } from 'react';
import {
  m,
  LazyMotion,
  AnimatePresence,
  domAnimation,
  useScroll,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import { Menu, X, ArrowUpLeft } from 'lucide-react';
import { siteConfig, buildWhatsAppUrl } from '../config/siteConfig';
import { MagneticButton } from './MagneticButton';
import { RollText } from './KineticType';
import { isMobileOrTouch, loadDomMax } from '../utils/pointer';

interface HeaderProps {
  onNavigateToSection?: (sectionId: string) => void;
  onScrollToTop?: () => void;
  enableLayoutMotion?: boolean;
}

interface NavLinkItem {
  id: 'showcase' | 'gallery' | 'services';
  href: string;
  label: string;
  isEn: boolean;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'showcase', href: '#showcase', label: 'Social Media', isEn: true },
  { id: 'gallery', href: '#gallery', label: 'كل الأعمال', isEn: false },
  { id: 'services', href: '#services', label: 'الخدمات', isEn: false },
];

export function Header({
  onNavigateToSection,
  onScrollToTop,
  enableLayoutMotion = false,
}: HeaderProps) {
  const [compact, setCompact] = useState(false);
  const [activeSection, setActiveSection] = useState<NavLinkItem['id'] | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const isMobile = isMobileOrTouch();

  // Smooth GPU-composited page scroll progress (direct on mobile to avoid per-frame spring JS loop)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  // 1 & 2. Dynamic Scroll Morph + Active-Section Spy (cached bounds, zero forced layout reads in scroll!)
  useEffect(() => {
    let rafId = 0;
    let resizeTimer = 0;
    let bounds: Array<{ id: NavLinkItem['id']; top: number; bottom: number }> = [];

    const measureBounds = () => {
      bounds = [];
      for (const { id } of NAV_LINKS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.offsetTop;
        bounds.push({ id, top, bottom: top + el.offsetHeight });
      }
    };

    const updateOnScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setCompact(y >= 50);

      if (bounds.length === 0) measureBounds();
      const markerY = y + window.innerHeight * 0.36;
      let current: NavLinkItem['id'] | null = null;
      for (const b of bounds) {
        if (markerY >= b.top && markerY < b.bottom) {
          current = b.id;
          break;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateOnScroll);
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measureBounds();
        updateOnScroll();
      }, 180);
    };

    measureBounds();
    updateOnScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [enableLayoutMotion]);

  return (
    <LazyMotion features={enableLayoutMotion || activeSection ? loadDomMax : domAnimation}>
    <header
      className="pointer-events-none fixed inset-x-0 z-50"
      style={{
        top: 'max(0.75rem, calc(env(safe-area-inset-top, 0px) + 0.4rem))',
        paddingInline: 'var(--container-px)',
      }}
    >
      <div
        className={`pointer-events-auto mx-auto w-full transition-[max-width] duration-400 ${
          compact ? 'max-w-[1160px]' : 'max-w-[1720px]'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
      >
        {/* Dynamic Apple Liquid-Glass Floating Pill Container (lightweight semi-opaque glass on mobile, full blur-2xl on lg+) */}
        <div
          className={`relative overflow-hidden rounded-full border transition-all duration-400 ${
            compact
              ? 'border-white/[0.12] bg-[#070B16]/94 lg:bg-[#070B16]/72 lg:backdrop-blur-2xl lg:saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_14px_32px_rgba(0,0,0,0.55)]'
              : 'border-white/[0.09] bg-[#060913]/88 lg:bg-[#060913]/38 lg:backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_28px_rgba(0,0,0,0.28)]'
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
          <nav
            aria-label="التنقل الرئيسي"
            className="relative z-10 flex items-center justify-between transition-[padding] duration-350"
            style={{
              gap: 'clamp(0.5rem, 1.4vw, 1.25rem)',
              paddingInline: compact ? 'clamp(0.65rem, 1.8vw, 1.25rem)' : 'clamp(0.75rem, 2vw, 1.5rem)',
              paddingBlock: compact ? 'clamp(0.35rem, 0.6vw, 0.5rem)' : 'clamp(0.4rem, 0.75vw, 0.62rem)',
              transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
            }}
          >
            {/* ===============================================================
                1. SIGNATURE DESIGNER BRAND LOCKUP (FM Monogram + Platinum Wordmark)
                =============================================================== */}
            <a
              href="#hero"
              onClick={(e) => {
                setActiveSection(null);
                if (onScrollToTop) {
                  e.preventDefault();
                  onScrollToTop();
                }
              }}
              className="group/brand flex min-h-[44px] min-w-0 shrink items-center outline-none focus-visible:ring-1 focus-visible:ring-blue-400/50"
              style={{ gap: 'clamp(0.5rem, 1vw, 0.75rem)' }}
            >
              {/* Custom 32x32 Smoked-Glass Squircle FM Monogram Badge */}
              <m.span
                dir="ltr"
                whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-8px_14px_rgba(37,99,235,0.28),0_4px_12px_rgba(0,0,0,0.45)]"
              >
                {/* Hover Specular Sheen Sweep Across FM Badge */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-500 ease-out group-hover/brand:translate-x-full"
                />
                <span className="font-en-display relative z-10 bg-gradient-to-b from-white via-[#F1F5F9] to-[#94A3B8] bg-clip-text text-[12.5px] font-semibold tracking-[-0.04em] text-transparent">
                  FM
                </span>
              </m.span>

              {/* Styled Platinum Arabic Wordmark */}
              <span
                className="font-ar-display block min-w-0 whitespace-nowrap bg-gradient-to-b from-[#FFFFFF] via-[#F1F5F9] to-[#CBD5E1] bg-clip-text py-[0.06em] leading-[1.2] text-transparent"
                style={{ fontSize: 'clamp(1.1rem, 1.5vw, 1.42rem)' }}
              >
                {siteConfig.name}
              </span>
            </a>

            {/* ===============================================================
                2. LIVE ACTIVE-SECTION SPY NAV LINKS (Strictly >= 1024px, never wraps)
                =============================================================== */}
            <ul
              className="hidden shrink-0 items-center lg:flex"
              style={{ gap: 'clamp(0.15rem, 0.5vw, 0.4rem)' }}
            >
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.href} className="shrink-0">
                    <a
                      href={link.href}
                      onClick={(e) => {
                        setActiveSection(link.id);
                        if (onNavigateToSection) {
                          e.preventDefault();
                          onNavigateToSection(link.id);
                        }
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`roll-trigger relative inline-flex min-h-[38px] items-center whitespace-nowrap rounded-full transition-all duration-200 ${
                        link.isEn ? 'font-en-ui font-bold' : 'font-ar-body font-semibold'
                      } ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-300 hover:-translate-y-[1px] hover:text-white'
                      }`}
                      style={{
                        paddingInline: 'clamp(0.75rem, 1.15vw, 1.05rem)',
                        fontSize: 'clamp(0.84rem, 0.98vw, 0.93rem)',
                      }}
                    >
                      {isActive && (
                        <m.span
                          layoutId="nav-active-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 z-0 rounded-full border border-white/[0.12] bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">
                        <RollText>{link.label}</RollText>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* ===============================================================
                3. REFINED COBALT-INDIGO GLASS WHATSAPP CTA + COMPACT MENU (< 1024px)
                =============================================================== */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <MagneticButton
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                strength={0.16}
                className="roll-trigger font-en-ui group/cta relative min-h-[44px] whitespace-nowrap overflow-hidden border border-blue-400/30 bg-[linear-gradient(135deg,#2563EB_0%,#1D4ED8_100%)] px-[clamp(0.85rem,1.4vw,1.25rem)] py-2 text-[clamp(0.8rem,0.95vw,0.92rem)] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_20px_rgba(37,99,235,0.35)] transition-shadow duration-250 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_26px_rgba(59,130,246,0.52)] lg:min-h-[40px]"
              >
                {/* Subtle Glass Sheen Intensifying on Hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.14] via-transparent to-transparent opacity-65 transition-opacity duration-250 group-hover/cta:opacity-100"
                />
                <span className="relative z-10 inline-flex items-center gap-1 sm:gap-1.5">
                  <RollText>WhatsApp</RollText>
                  <ArrowUpLeft
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:-translate-x-[2px] group-hover/cta:-translate-y-[2px] sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                </span>
              </MagneticButton>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                aria-expanded={mobileOpen}
                className="press-tactile inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-white/14 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.12] lg:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </nav>

          {/* =================================================================
              4. HAIRLINE SCROLL PROGRESS BEAM (1.5px Along Bottom Inner Edge)
              ================================================================= */}
          <div
            aria-hidden="true"
            dir="ltr"
            className="pointer-events-none absolute inset-x-7 bottom-0 z-20 h-[1.5px] overflow-hidden rounded-full bg-white/[0.04]"
          >
            <m.div
              className="h-full w-full origin-left rounded-full shadow-[0_0_8px_rgba(59,130,246,0.75)]"
              style={{
                scaleX: prefersReduced || isMobile ? scrollYProgress : smoothProgress,
                background: 'linear-gradient(90deg, transparent, #3B82F6, #93C5FD)',
              }}
            />
          </div>
        </div>

        {/* Mobile & Tablet (< 1024px) Floating Liquid-Glass Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <m.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="mt-2 lg:hidden"
            >
              <div className="rounded-3xl border border-white/[0.12] bg-[#070B16]/96 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_48px_rgba(0,0,0,0.65)]">
                <ul className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => {
                    const isActive = activeSection === link.id;
                    return (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          onClick={(e) => {
                            setActiveSection(link.id);
                            setMobileOpen(false);
                            if (onNavigateToSection) {
                              e.preventDefault();
                              onNavigateToSection(link.id);
                            }
                          }}
                          className={`flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-[16px] transition-colors ${
                            link.isEn ? 'font-en-ui font-bold' : 'font-ar-body font-semibold'
                          } ${
                            isActive
                              ? 'border border-white/[0.12] bg-white/[0.09] text-white'
                              : 'text-slate-200 hover:bg-white/[0.07] hover:text-white'
                          }`}
                        >
                          <span>{link.label}</span>
                          {isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_#3B82F6]" />
                          )}
                        </a>
                      </li>
                    );
                  })}
                  <li>
                    <a
                      href="#contact"
                      onClick={(e) => {
                        setMobileOpen(false);
                        if (onNavigateToSection) {
                          e.preventDefault();
                          onNavigateToSection('contact');
                        }
                      }}
                      className="font-ar-body flex min-h-[48px] items-center justify-between rounded-2xl px-4 text-[16px] font-semibold text-sky-300 transition-colors hover:bg-white/[0.07] hover:text-white"
                    >
                      <span>كلّمني</span>
                      <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                </ul>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </header>
    </LazyMotion>
  );
}
