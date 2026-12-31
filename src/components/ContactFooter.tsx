import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ArrowUpLeft,
  ArrowUp,
  Check,
  Copy,
  Facebook,
  Instagram,
  MessageCircle,
} from 'lucide-react';
import { siteConfig, buildWhatsAppUrl } from '../config/siteConfig';
import { isFinePointer, isMobileOrTouch } from '../utils/pointer';
import { MagneticButton } from './MagneticButton';
import { LiquidGlass } from './LiquidGlass';
import { FlutedGlassBackdrop } from './FlutedGlassBackdrop';
import { DisplayReveal, HandDrawnStroke, RollText } from './KineticType';

gsap.registerPlugin(ScrollTrigger);

interface ContactFooterProps {
  onNavigateToSection?: (sectionId: string) => void;
  onScrollToTop: () => void;
}

interface ScopeOption {
  id: string;
  label: string;
  isEn?: boolean;
  whatsappMsg: string;
}

const SCOPE_OPTIONS: ScopeOption[] = [
  {
    id: 'book-covers',
    label: 'أغلفة مذكرات وكتب',
    whatsappMsg: 'أهلاً يا فابيو، كنت حابب أستفسر عن تصميم أغلفة مذكرات وكتب.',
  },
  {
    id: 'social-media',
    label: 'Social Media',
    isEn: true,
    whatsappMsg: 'أهلاً يا فابيو، كنت حابب أستفسر عن شغل بوستات وإعلانات سوشيال ميديا.',
  },
  {
    id: 'thumbnails',
    label: 'YouTube Thumbnails',
    isEn: true,
    whatsappMsg: 'أهلاً يا فابيو، كنت حابب أستفسر عن تصميم ثامبنيلز يوتيوب.',
  },
  {
    id: 'page-branding',
    label: 'هوية بصرية',
    whatsappMsg: 'أهلاً يا فابيو، كنت حابب أستفسر عن تجهيز هوية بصرية كاملة لصفحتي.',
  },
  {
    id: 'full-pack',
    label: 'باقة كاملة',
    whatsappMsg:
      'أهلاً يا فابيو، كنت حابب أستفسر عن باقة تصميم كاملة (أغلفة + سوشيال ميديا + ثامبنيلز).',
  },
];

const FOOTER_NAV_LINKS = [
  { href: '#showcase', label: 'Social Media', isEn: true },
  { href: '#gallery', label: 'كل الأعمال', isEn: false },
  { href: '#services', label: 'الخدمات', isEn: false },
  { href: '#contact', label: 'تواصل', isEn: false },
];

function LinktreeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.736 5.853 17.965 1.5l2.132 2.195-4.441 4.321H22v3.081h-6.377l4.474 4.372-2.132 2.145L12 11.616l-5.965 5.998-2.132-2.145 4.474-4.372H2V8.016h6.344L3.903 3.695 6.035 1.5l4.229 4.353V0h3.472v5.853ZM10.264 16.017h3.472V24h-3.472v-7.983Z" />
    </svg>
  );
}

const FOOTER_SOCIALS = [
  { label: 'WhatsApp', href: buildWhatsAppUrl(), icon: MessageCircle },
  { label: 'Facebook', href: siteConfig.socialLinks.facebook, icon: Facebook },
  { label: 'Instagram', href: siteConfig.socialLinks.instagram, icon: Instagram },
  { label: 'Linktree', href: siteConfig.socialLinks.linktree, icon: LinktreeIcon },
];

const WORDMARK_FONT_STYLE = { fontSize: 'clamp(2.15rem, 11.4vw, 13.8rem)', lineHeight: 0.9 };

export function ContactFooter({
  onNavigateToSection,
  onScrollToTop,
}: ContactFooterProps) {
  const [selectedScope, setSelectedScope] = useState<string>('social-media');
  const [phoneCopied, setPhoneCopied] = useState(false);
  const copyTimerRef = useRef<number>(0);
  const ctaCardRef = useRef<HTMLDivElement>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);
  const wordmarkRiseRef = useRef<HTMLDivElement>(null);
  const wordmarkGlowRef = useRef<HTMLSpanElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = isMobileOrTouch();

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const currentScope =
    SCOPE_OPTIONS.find((s) => s.id === selectedScope) || SCOPE_OPTIONS[1];
  const dynamicWhatsAppUrl = buildWhatsAppUrl(currentScope.whatsappMsg);

  const handleCtaMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ctaCardRef.current || !isFinePointer()) return;
    const rect = ctaCardRef.current.getBoundingClientRect();
    ctaCardRef.current.style.setProperty('--cta-x', `${e.clientX - rect.left}px`);
    ctaCardRef.current.style.setProperty('--cta-y', `${e.clientY - rect.top}px`);
  };

  const handleWordmarkMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!wordmarkWrapRef.current || !wordmarkGlowRef.current || !isFinePointer()) return;
    const rect = wordmarkWrapRef.current.getBoundingClientRect();
    const mask = `radial-gradient(360px circle at ${e.clientX - rect.left}px ${e.clientY - rect.top}px, #000 0%, rgba(0,0,0,0.6) 45%, transparent 80%)`;
    wordmarkGlowRef.current.style.opacity = '1';
    wordmarkGlowRef.current.style.maskImage = mask;
    wordmarkGlowRef.current.style.webkitMaskImage = mask;
  };

  const handleWordmarkMouseLeave = () => {
    if (wordmarkGlowRef.current) wordmarkGlowRef.current.style.opacity = '0';
  };

  useGSAP(() => {
    if (isMobile || prefersReduced || !wordmarkWrapRef.current || !wordmarkRiseRef.current) return;
    gsap.fromTo(
      wordmarkRiseRef.current,
      { yPercent: 45, opacity: 0.3 },
      {
        yPercent: 0,
        opacity: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: wordmarkWrapRef.current,
          start: 'top 98%',
          end: 'bottom 88%',
          scrub: 0.85,
        },
      }
    );
  }, [isMobile, prefersReduced]);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.displayPhone);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = siteConfig.displayPhone;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setPhoneCopied(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setPhoneCopied(false), 2200);
  };

  return (
    <>
      <section
        id="contact"
        aria-labelledby="cta-heading"
        className="section-fluid-py relative z-10 scroll-mt-24 overflow-x-clip sm:scroll-mt-28"
      >
        <div className="studio-container">
          <m.div
            initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 12 : 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={isMobile ? { once: true, amount: 0.05, margin: '80px 0px' } : { once: true, amount: 0.15 }}
            transition={{ duration: isMobile ? 0.38 : 0.6, ease: [0.23, 1, 0.32, 1] }}
            ref={ctaCardRef}
            onMouseMove={handleCtaMouseMove}
            className="relative overflow-hidden rounded-[28px] p-[1.5px] shadow-[0_40px_100px_-24px_rgba(0,0,0,0.92)] sm:rounded-[36px]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px] sm:rounded-[36px]"
            >
              <div className="cta-border-spinner" />
            </div>

            <div className="relative overflow-hidden rounded-[26.5px] bg-gradient-to-b from-[#0A1024]/92 via-[#070B1A]/95 to-[#050712]/98 px-4 py-11 text-center sm:rounded-[34.5px] sm:px-12 sm:py-20 md:backdrop-blur-xl">
              <FlutedGlassBackdrop variant="cta" />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  background:
                    'radial-gradient(540px circle at var(--cta-x, 50%) var(--cta-y, 45%), rgba(129,140,248,0.16) 0%, rgba(37,99,235,0.12) 38%, transparent 78%)',
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-10%] -bottom-28 h-[280px] rounded-full md:blur-[95px]"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 90% at 50% 100%, rgba(129,140,248,0.34) 0%, rgba(37,99,235,0.38) 44%, transparent 82%)',
                }}
              />

              <div
                dir="ltr"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none overflow-hidden opacity-[0.05]"
              >
                <div className="cta-bg-marquee flex w-max items-center gap-12 whitespace-nowrap font-en-display text-[clamp(4rem,10vw,9rem)] font-bold uppercase tracking-[-0.03em] text-stroke-studio">
                  <span>LET&apos;S CREATE SOMETHING BOLD ✦ START A PROJECT ✦</span>
                  <span>LET&apos;S CREATE SOMETHING BOLD ✦ START A PROJECT ✦</span>
                </div>
              </div>

              <div className="relative z-20 mx-auto max-w-3xl">
                <div className="mb-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-emerald-400/28 bg-emerald-950/60 px-3.5 py-1.5 md:bg-emerald-950/35 md:backdrop-blur-md sm:mb-6 sm:gap-2.5 sm:px-4">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34D399]" />
                  </span>
                  <span className="font-en-ui text-[10.5px] font-bold uppercase tracking-[0.12em] text-emerald-200 sm:text-[12px] sm:tracking-[0.14em]">
                    AVAILABLE FOR NEW PROJECTS
                  </span>
                  <span className="hidden text-emerald-400/50 sm:inline">•</span>
                  <span className="font-ar-body text-[12.5px] font-semibold text-emerald-100 sm:text-[13px]">
                    متاح لشغل جديد
                  </span>
                </div>

                <div dir="ltr" className="mb-2 flex justify-center">
                  <span className="relative inline-block pb-2">
                    <span
                      className="font-en-script inline-block -rotate-2 bg-gradient-to-r from-[#22D3EE] via-[#818CF8] to-[#A78BFA] bg-clip-text font-bold text-transparent md:drop-shadow-[0_0_24px_rgba(129,140,248,0.4)]"
                      style={{ fontSize: 'clamp(1.65rem, 4.5vw, 2.85rem)', lineHeight: 1.15 }}
                    >
                      Let&apos;s Create
                    </span>
                    <HandDrawnStroke
                      variant="underline"
                      color="#818CF8"
                      className="absolute -bottom-0.5 left-0 h-3.5 w-full"
                    />
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
                  <DisplayReveal
                    as="h2"
                    id="cta-heading"
                    lang="ar"
                    text="عايز تطلّع شغلك"
                    className="font-ar-display text-[#FFFFFF]"
                    style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
                  />
                  <DisplayReveal
                    as="span"
                    lang="ar"
                    delay={0.08}
                    text="بمستوى تاني؟"
                    className="font-ar-display text-[#38BDF8]"
                    style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
                  />
                </div>

                <p className="font-ar-body mx-auto mt-3.5 max-w-xl text-[16px] font-medium leading-[1.8] text-[#E2E8F0] sm:mt-4 sm:text-[19px] sm:leading-[1.85]">
                  اختار نوع الشغل اللي محتاجه وابعتلي على واتساب على طول.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-8 sm:gap-2.5">
                  {SCOPE_OPTIONS.map((scope) => {
                    const isSelected = scope.id === selectedScope;
                    return (
                      <button
                        key={scope.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedScope(scope.id)}
                        className={`press-tactile relative min-h-[44px] rounded-full px-4 py-2 text-[13.5px] transition-colors sm:px-5 sm:text-[15px] ${
                          scope.isEn ? 'font-en-ui font-bold' : 'font-ar-body font-semibold'
                        } ${
                          isSelected
                            ? 'text-white'
                            : 'border border-white/14 bg-white/[0.04] text-slate-200 hover:border-indigo-400/45 hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        {isSelected && (
                          <m.span
                            layoutId="ctaScopeActivePill"
                            transition={{ type: 'spring', bounce: 0.15, duration: 0.42 }}
                            className="absolute inset-0 z-0 rounded-full border border-indigo-300/60 bg-gradient-to-l from-[#2563EB]/90 via-[#4F46E5]/90 to-[#0EA5E9]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.44),0_10px_28px_-6px_rgba(99,102,241,0.7)]"
                          />
                        )}
                        <span className="relative z-10">{scope.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex flex-col items-center gap-3 sm:mt-10">
                  <div className="relative w-full max-w-[340px] sm:inline-block sm:w-auto sm:max-w-none">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 hidden rounded-full bg-gradient-to-l from-[#2563EB]/50 via-[#818CF8]/45 to-[#0EA5E9]/45 opacity-60 blur-xl md:block"
                    />
                    <LiquidGlass className="relative w-full rounded-full p-1.5 sm:w-auto">
                      <MagneticButton
                        href={dynamicWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        strength={0.24}
                        className="roll-trigger cta-beam-sweep font-ar-body group relative min-h-[52px] w-full overflow-hidden bg-gradient-to-l from-[#2563EB] via-[#4F46E5] to-[#0EA5E9] px-6 py-3.5 text-[16px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_22px_54px_-10px_rgba(59,130,246,0.9)] hover:brightness-110 sm:w-auto sm:px-10 sm:py-4 sm:text-[18px]"
                      >
                        <RollText>كلّمني على واتساب</RollText>
                        <ArrowUpLeft
                          className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </MagneticButton>
                    </LiquidGlass>
                  </div>

                  <span className="font-ar-body text-[14px] font-medium text-sky-200/90">
                    الرسالة متجهّزة لـ:{' '}
                    <span className="font-semibold text-white">{currentScope.label}</span>
                  </span>
                </div>
              </div>
            </div>
          </m.div>
        </div>
      </section>

      <footer className="relative z-10 overflow-hidden bg-[#04050B]/98 md:bg-[#04050B]/95 md:backdrop-blur-md">
        <div
          aria-hidden="true"
          className="h-[1px] w-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(129,140,248,0.48) 50%, transparent 100%)',
          }}
        />

        <m.div
          initial={prefersReduced ? false : { opacity: 0, y: isMobile ? 12 : 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={isMobile ? { once: true, amount: 0.05, margin: '80px 0px' } : { once: true, amount: 0.15 }}
          transition={{ duration: isMobile ? 0.38 : 0.6, ease: [0.23, 1, 0.32, 1] }}
          className="studio-container grid grid-cols-1 gap-10 py-12 md:grid-cols-12"
        >
          {/* Col 1: Brand Lockup */}
          <div className="flex flex-col items-start gap-4 md:col-span-5">
            <div>
              <div className="font-ar-display text-[36px] leading-none text-[#FFFFFF] sm:text-[42px]">
                {siteConfig.name}
              </div>
              <div
                dir="ltr"
                className="font-en-ui mt-1 text-xs font-bold uppercase tracking-[0.2em] text-[#38BDF8]"
              >
                GRAPHIC DESIGNER
              </div>
            </div>
            <p className="font-ar-body max-w-md text-[16px] font-medium leading-[1.8] text-[#E2E8F0]">
              أغلفة مذكرات وكتب، بوستات وإعلانات سوشيال ميديا، وثامبنيلز يوتيوب.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div className="md:col-span-2">
            <h3
              dir="ltr"
              className="font-en-ui mb-3 text-right text-xs font-bold uppercase tracking-[0.2em] text-slate-400 md:mb-4"
            >
              NAVIGATION
            </h3>
            <ul className="grid grid-cols-2 gap-1 md:flex md:flex-col md:gap-2">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      if (onNavigateToSection) {
                        e.preventDefault();
                        onNavigateToSection(link.href.slice(1));
                      }
                    }}
                    className={`roll-trigger inline-flex min-h-[44px] items-center text-[15.5px] font-semibold text-slate-200 transition-colors hover:text-[#38BDF8] sm:text-[16px] ${
                      link.isEn ? 'font-en-ui font-bold' : 'font-ar-body'
                    }`}
                  >
                    <RollText>{link.label}</RollText>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Direct Contact (WhatsApp + Phone Copy Pill + Instagram) */}
          <div className="md:col-span-3">
            <h3
              dir="ltr"
              className="font-en-ui mb-4 text-right text-xs font-bold uppercase tracking-[0.2em] text-slate-400"
            >
              DIRECT CONTACT
            </h3>
            <div className="flex flex-col gap-3">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-en-ui group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-bold text-[#38BDF8] transition-colors hover:text-white"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp Direct</span>
                <ArrowUpLeft
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={handleCopyPhone}
                aria-label="نسخ رقم الموبايل"
                className="press-tactile group flex min-h-[44px] w-full max-w-full items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-left transition-colors hover:border-sky-400/40 hover:bg-white/[0.07] sm:w-fit"
              >
                <span
                  dir="ltr"
                  className="font-en-ui tabular-nums text-[14px] font-bold text-slate-200"
                >
                  {siteConfig.displayPhone}
                </span>
                <AnimatePresence mode="wait">
                  {phoneCopied ? (
                    <m.span
                      key="copied"
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      className="font-ar-body inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-sky-400/18 px-2.5 py-0.5 text-[12px] font-semibold text-sky-300"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>تم النسخ</span>
                    </m.span>
                  ) : (
                    <m.span
                      key="copy"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="shrink-0 text-slate-400 transition-colors group-hover:text-[#38BDF8]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </m.span>
                  )}
                </AnimatePresence>
              </button>

              <a
                href={siteConfig.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-en-ui group inline-flex min-h-[44px] items-center gap-2 text-[14px] font-bold text-slate-300 transition-colors hover:text-[#38BDF8]"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span dir="ltr">@_fabiomichael</span>
                <ArrowUpLeft
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* Col 4: Social Glass Pills & Back-to-Top */}
          <div className="flex flex-col items-start justify-between gap-6 md:col-span-2 md:items-end">
            <div>
              <h3
                dir="ltr"
                className="font-en-ui mb-4 text-right text-xs font-bold uppercase tracking-[0.2em] text-slate-400 md:text-left"
              >
                FOLLOW
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                {FOOTER_SOCIALS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="press-tactile liquid-glass inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-slate-200 transition-transform duration-200 hover:-translate-y-1 hover:border-indigo-400/50 hover:text-[#38BDF8]"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>

            <MagneticButton
              onClick={onScrollToTop}
              ariaLabel="اطلع لفوق"
              strength={0.22}
              className="liquid-glass font-ar-body group gap-2 px-4 py-2.5 text-[14px] font-semibold text-slate-100 hover:border-indigo-400/50 hover:text-[#38BDF8]"
            >
              <span>اطلع لفوق</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-400/18 text-[#818CF8] transition-transform duration-200 group-hover:-translate-y-0.5">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </span>
            </MagneticButton>
          </div>
        </m.div>

        {/* Monumental Edge-to-Edge Interactive Footer Wordmark */}
        <div
          ref={wordmarkWrapRef}
          onMouseMove={handleWordmarkMouseMove}
          onMouseLeave={handleWordmarkMouseLeave}
          dir="ltr"
          className="relative w-full select-none overflow-hidden px-2 pt-2 pb-4 text-center"
        >
          <div ref={wordmarkRiseRef} className="relative inline-block w-full will-change-transform">
            <span
              className="font-en-display block w-full whitespace-nowrap bg-gradient-to-b from-white/[0.22] via-slate-300/[0.12] to-white/[0.04] bg-clip-text font-bold uppercase tracking-[-0.04em] text-transparent"
              style={WORDMARK_FONT_STYLE}
            >
              FABIO MICHAEL
            </span>
            <span
              ref={wordmarkGlowRef}
              aria-hidden="true"
              className="font-en-display pointer-events-none absolute inset-0 block w-full whitespace-nowrap bg-gradient-to-r from-[#22D3EE] via-[#818CF8] to-[#3B82F6] bg-clip-text font-bold uppercase tracking-[-0.04em] text-transparent opacity-0 transition-opacity duration-300"
              style={{
                ...WORDMARK_FONT_STYLE,
                filter: 'drop-shadow(0 0 28px rgba(129,140,248,0.48))',
              }}
            >
              FABIO MICHAEL
            </span>
          </div>
        </div>

        <div
          className="border-t border-white/[0.06] pt-5"
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="studio-container flex flex-col items-center justify-between gap-3 text-[14px] sm:flex-row">
            <span className="font-ar-body font-medium text-slate-300">
              © 2026 {siteConfig.name}
            </span>
            <span
              dir="ltr"
              className="font-en-ui text-xs font-bold uppercase tracking-[0.2em] text-slate-400"
            >
              CRAFTED FOR BOLD VISUALS
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
