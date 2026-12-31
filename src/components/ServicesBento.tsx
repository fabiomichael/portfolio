import { useRef, useState } from 'react';
import { m } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { BookOpen, Megaphone, Youtube, LayoutTemplate, ArrowUpLeft } from 'lucide-react';
import type { CategoryKey, PortfolioProject } from '../types/portfolio';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { GlareCard } from './GlareCard';
import { PhoneMockup3D } from './PhoneMockup3D';
import { TypoBadge3D } from './TypoBadge3D';
import { DisplayReveal } from './KineticType';
import { isFinePointer, isMobileOrTouch, prefersReducedMotion } from '../utils/pointer';

gsap.registerPlugin(ScrollTrigger);

interface ServicesBentoProps {
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject, list: PortfolioProject[]) => void;
}

interface CleanService {
  id: CategoryKey;
  index: string;
  tagEn: string;
  titleAr: string;
  descriptionAr: string;
  spec: string;
}

const SERVICES: CleanService[] = [
  {
    id: 'book-covers',
    index: '01',
    tagEn: 'BOOK COVERS',
    titleAr: 'أغلفة المذكرات والكتب',
    descriptionAr: 'أغلفة جاهزة للطباعة بأعلى دقة، تبرز اسمك ومادتك وتفرق في شكل المذكرة.',
    spec: 'CMYK · 300 DPI · Front & Back',
  },
  {
    id: 'social-media',
    index: '02',
    tagEn: 'SOCIAL MEDIA',
    titleAr: 'بوستات وإعلانات السوشيال ميديا',
    descriptionAr: 'إعلانات حجز ومراجعات وحملات سوشيال ميديا توصل رسالتك وتشد العين.',
    spec: 'Campaigns · Ads · Mobile-First',
  },
  {
    id: 'thumbnails',
    index: '03',
    tagEn: 'YOUTUBE THUMBNAILS',
    titleAr: 'ثامبنيلز اليوتيوب',
    descriptionAr: 'ثامبنيلز بألوان وتكوين واضح يرفع نسبة النقرات على فيديوهاتك.',
    spec: '16:9 · High-CTR Contrast',
  },
  {
    id: 'social-branding',
    index: '04',
    tagEn: 'FACEBOOK BRANDING',
    titleAr: 'الهوية البصرية للصفحات',
    descriptionAr: 'تجهيز واجهة صفحتك بشكل متناسق ومحترف يدي انطباع قوي من أول زيارة.',
    spec: 'Ultra-Wide Cover · Profile System',
  },
];

const WORKFLOW_STEPS = [
  {
    index: '01',
    tagEn: 'BRIEF',
    title: 'استلام التفاصيل',
    description: 'ابعتلي فكرة التصميم والكلام المطلوب والمقاس على واتساب.',
  },
  {
    index: '02',
    tagEn: 'DIRECTION',
    title: 'التصميم والتنفيذ',
    description: 'بجهّزلك الفكرة والألوان والخطوط بالشكل اللي يليق بهويتك.',
  },
  {
    index: '03',
    tagEn: 'POLISH',
    title: 'المراجعة والتعديلات',
    description: 'بتشوف الشغل ونظبط سوا أي تعديل تحبّه لحد ما ترضى تماماً.',
  },
  {
    index: '04',
    tagEn: 'DELIVERY',
    title: 'التسليم النهائي',
    description: 'بتستلم الملفات بجودة نهائية جاهزة للنشر أو الطباعة على طول.',
  },
];

const SERVICE_ICONS = {
  'book-covers': BookOpen,
  'social-media': Megaphone,
  thumbnails: Youtube,
  'social-branding': LayoutTemplate,
};

export function ServicesBento({ projects, onSelectProject }: ServicesBentoProps) {
  const [activeService, setActiveService] = useState<CategoryKey>('social-media');
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [externalInteractTick, setExternalInteractTick] = useState(0);
  const workflowRef = useRef<HTMLDivElement>(null);
  const trackFillRef = useRef<HTMLDivElement>(null);
  const isMobile = isMobileOrTouch();

  useGSAP(
    () => {
      // Progress track is hidden below lg (1024px) — never attach a scrub ScrollTrigger on mobile/tablet
      if (!workflowRef.current || !trackFillRef.current || window.innerWidth < 1024) return;
      if (prefersReducedMotion()) {
        gsap.set(trackFillRef.current, { scaleX: 1 });
        return;
      }
      gsap.fromTo(
        trackFillRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: workflowRef.current,
            start: 'top 78%',
            end: 'bottom 60%',
            scrub: 0.8,
          },
        }
      );
    },
    { scope: workflowRef }
  );

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="section-fluid-py relative z-10 scroll-mt-24 overflow-x-clip sm:scroll-mt-28"
    >
      <div className="studio-container">
        {/* Section Header + Matching 3D Tactile Pill ("Live") */}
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
                04 // SERVICES
              </span>
              <span className="h-[1px] w-10 bg-indigo-400/45" />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <DisplayReveal
                as="h2"
                id="services-heading"
                lang="ar"
                text="الخدمات"
                className="font-ar-display text-[#FFFFFF]"
                style={{ fontSize: 'var(--type-section-title)', lineHeight: 1.22 }}
              />
              <TypoBadge3D label="Live" rotateDeg={-6} delay={0.12} />
            </div>
          </div>

          <p
            className="font-ar-body max-w-lg font-medium text-[#E2E8F0]"
            style={{ fontSize: 'var(--type-hero-sub)', lineHeight: 1.65 }}
          >
            اختار أي خدمة وشوف شكل الشغل عليها لايف على الموبايل.
          </p>
        </div>

        {/* ===================================================================
            COHESIVE 12-COL INTERACTIVE SPLIT STAGE (6 / 6 GENEROUS SPLIT)
            Right (6 cols): 2x2 Luminous Bento Service Cards
            Left (6 cols): Large Apple.com-Style Static Top-Half iPhone 16 Pro
            =================================================================== */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* RIGHT SIDE (RTL Start — 2x2 Bento Service Cards) */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5 lg:col-span-6">
            {SERVICES.map((service, idx) => {
              const Icon = SERVICE_ICONS[service.id];
              const isSelected = activeService === service.id;

              return (
                <m.div
                  key={service.id}
                  initial={{ opacity: 0.01, y: isMobile ? 12 : 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={
                    isMobile
                      ? { once: true, amount: 0.05, margin: '80px 0px' }
                      : { once: true, amount: 0.15 }
                  }
                  transition={{
                    duration: isMobile ? 0.36 : 0.5,
                    delay: isMobile ? 0 : idx * 0.06,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                  onMouseEnter={() => {
                    if (isFinePointer()) {
                      setIsCardHovered(true);
                      setActiveService(service.id);
                    }
                  }}
                  onMouseLeave={() => {
                    if (isFinePointer()) {
                      setIsCardHovered(false);
                    }
                  }}
                  onClick={() => {
                    setActiveService(service.id);
                    setExternalInteractTick((t) => t + 1);
                  }}
                >
                  <GlareCard
                    tilt
                    maxTilt={5}
                    bottomBleed
                    className={`h-full cursor-pointer p-5 transition-[border-color,box-shadow] duration-250 sm:p-7 ${
                      isSelected
                        ? 'border-indigo-400/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_26px_60px_-20px_rgba(79,70,229,0.55)]'
                        : ''
                    }`}
                  >
                    <div className="flex h-full flex-col justify-between gap-4 sm:gap-6">
                      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                        <div className="glass-keycap-3d flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] text-[#C7D2FE] sm:h-13 sm:w-13 sm:rounded-[16px]">
                          <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                        </div>

                        <span
                          dir="ltr"
                          className={`font-en-ui tabular-nums whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] transition-colors sm:text-[10.5px] sm:tracking-[0.1em] ${
                            isSelected
                              ? 'border-indigo-300/50 bg-indigo-500/22 text-cyan-200'
                              : 'border-white/12 bg-white/[0.04] text-[#818CF8]'
                          }`}
                        >
                          {service.index} // {service.tagEn}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-ar-display text-[24px] text-[#FFFFFF] sm:text-[29px]">
                          {service.titleAr}
                        </h3>
                        <p className="font-ar-body mt-1.5 text-[15px] font-medium leading-[1.75] text-[#E2E8F0] sm:mt-2 sm:text-[16px] sm:leading-[1.8]">
                          {service.descriptionAr}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3 sm:pt-4">
                        <span
                          dir="ltr"
                          className="font-en-ui truncate text-[12px] font-bold tracking-wide text-slate-400"
                        >
                          {service.spec}
                        </span>

                        <a
                          href={buildWhatsAppUrl(
                            `أهلاً يا فابيو، كنت حابب أستفسر عن شغل (${service.titleAr}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="font-ar-body group inline-flex min-h-[44px] shrink-0 items-center gap-1 px-2 text-[14px] font-semibold text-[#38BDF8] transition-colors hover:text-white"
                        >
                          <span>اطلب دلوقتي</span>
                          <ArrowUpLeft
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                  </GlareCard>
                </m.div>
              );
            })}
          </div>

          {/* LEFT SIDE (RTL End — Transparent Stage so Subtle Grid Flows Cleanly Behind iPhone 16 Pro) */}
          <div className="relative border-0 bg-transparent pt-4 shadow-none lg:col-span-6 lg:pt-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/3 z-0 hidden h-[260px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full md:block md:blur-[90px] lg:h-[340px] lg:w-[380px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(37, 99, 235, 0.14) 0%, transparent 74%)',
              }}
            />
            <div className="relative z-10 border-0 bg-transparent shadow-none">
              <PhoneMockup3D
                activeService={activeService}
                onSelectService={setActiveService}
                projects={projects}
                onSelectProject={onSelectProject}
                externalHoverPaused={isCardHovered}
                externalInteractionTick={externalInteractTick}
              />
            </div>
          </div>
        </div>

        {/* Scroll-Drawn Workflow Progress Track (Steps 01 -> 04) */}
        <div
          ref={workflowRef}
          className="mt-10 rounded-[24px] border border-white/[0.1] bg-gradient-to-b from-[#0B1022]/85 to-[#060914]/94 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] md:rounded-[28px] md:backdrop-blur-xl sm:p-10 lg:mt-12"
        >
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span
                dir="ltr"
                className="font-en-ui text-xs font-bold uppercase tracking-[0.2em] text-[#818CF8]"
              >
                PROCESS // HOW WE WORK
              </span>
              <h3 className="font-ar-display mt-1.5 text-[28px] text-[#FFFFFF] sm:text-[34px]">
                إزاي بنشتغل من أول رسالة لحد التسليم
              </h3>
            </div>
          </div>

          <div className="relative mb-8 hidden h-[3px] w-full overflow-hidden rounded-full bg-white/[0.08] lg:block">
            <div
              ref={trackFillRef}
              className="h-full w-full origin-right rounded-full bg-gradient-to-l from-[#2563EB] via-[#818CF8] to-[#22D3EE] shadow-[0_0_20px_rgba(129,140,248,0.8)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.index}
                className="relative flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"
              >
                <div className="flex items-center justify-between">
                  <span
                    dir="ltr"
                    className="font-en-display tabular-nums text-[22px] font-bold text-[#818CF8]"
                  >
                    {step.index}
                  </span>
                  <span
                    dir="ltr"
                    className="font-en-ui text-[12px] font-bold tracking-[0.14em] text-slate-400"
                  >
                    {step.tagEn}
                  </span>
                </div>
                <h4 className="font-ar-display text-[22px] text-[#FFFFFF]">
                  {step.title}
                </h4>
                <p className="font-ar-body text-[16px] font-medium leading-[1.8] text-[#E2E8F0]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
