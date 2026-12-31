import { useCallback, useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from 'react';
import {
  m,
  LazyMotion,
  AnimatePresence,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion';
import {
  X,
  ChevronRight,
  ChevronLeft,
  ArrowUpLeft,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { buildWhatsAppUrl, getCleanCategoryLabel } from '../config/siteConfig';
import { loadDomMax } from '../utils/pointer';
import { LiquidGlass } from './LiquidGlass';

interface LightboxProps {
  project: PortfolioProject | null;
  projectList: PortfolioProject[];
  onClose: () => void;
  onNavigate: (next: PortfolioProject) => void;
}

type ViewTab = 'front' | 'back' | 'spread' | 'main';
type ProfileShape = 'square' | 'circle';

const PROFILE_SHAPES: Array<{ key: ProfileShape; label: string }> = [
  { key: 'square', label: 'مربع' },
  { key: 'circle', label: 'دائري' },
];

const PILL_BTN_BASE =
  'press-tactile font-ar-body min-h-[44px] whitespace-nowrap rounded-full px-3.5 text-[14px] font-semibold transition-colors sm:min-h-[40px] sm:px-4 sm:text-[15px]';

export function Lightbox({
  project,
  projectList,
  onClose,
  onNavigate,
}: LightboxProps) {
  const [activeViewTab, setActiveViewTab] = useState<ViewTab>('main');
  const [profileShape, setProfileShape] = useState<ProfileShape>('square');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const prefersReduced = useReducedMotion();

  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const panStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const toggleTapZoom = () => {
    setZoom((z) => {
      if (z > 1.05) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return 2;
    });
  };

  useEffect(() => {
    if (!project) return;
    if (project.views.front) setActiveViewTab('front');
    else if (project.views.spread) setActiveViewTab('spread');
    else setActiveViewTab('main');
    setProfileShape('square');
    resetZoom();
  }, [project]);

  useEffect(() => {
    resetZoom();
  }, [activeViewTab, profileShape]);

  const curIdx = project ? projectList.findIndex((p) => p.id === project.id) : -1;

  const stepProject = useCallback(
    (delta: number) => {
      if (!project || projectList.length < 2 || curIdx < 0) return;
      onNavigate(projectList[(curIdx + delta + projectList.length) % projectList.length]);
    },
    [project, projectList, curIdx, onNavigate]
  );

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') stepProject(1);
      else if (e.key === 'ArrowRight') stepProject(-1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose, stepProject]);

  const handleSwipeEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (zoom > 1.05) return;
    const projected = info.offset.x + info.velocity.x * 0.16;
    if (projected < -55) stepProject(1);
    else if (projected > 55) stepProject(-1);
  };

  const handleStageTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = zoom;
      panStartRef.current = null;
    } else if (e.touches.length === 1 && zoom > 1.05) {
      panStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        px: pan.x,
        py: pan.y,
      };
    }
  };

  const handleStageTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const nextZoom = Math.min(
        3,
        Math.max(1, pinchStartZoomRef.current * (Math.hypot(dx, dy) / pinchStartDistRef.current))
      );
      setZoom(nextZoom);
      if (nextZoom <= 1.02) setPan({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && zoom > 1.05 && panStartRef.current) {
      const maxOffset = (zoom - 1) * 160;
      const clamp = (val: number) => Math.max(-maxOffset, Math.min(maxOffset, val));
      setPan({
        x: clamp(panStartRef.current.px + (e.touches[0].clientX - panStartRef.current.x)),
        y: clamp(panStartRef.current.py + (e.touches[0].clientY - panStartRef.current.y)),
      });
    }
  };

  const handleStageTouchEnd = () => {
    pinchStartDistRef.current = null;
    panStartRef.current = null;
    if (zoom <= 1.05) resetZoom();
  };

  const handleImageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      toggleTapZoom();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  const isZoomed = zoom > 1.05;
  const viewTabs: Array<{ key: ViewTab; label: string }> = [];
  if (project?.views.front) viewTabs.push({ key: 'front', label: 'الوش' });
  if (project?.views.back) viewTabs.push({ key: 'back', label: 'الضهر' });
  if (project?.views.spread && viewTabs.length > 0) viewTabs.push({ key: 'spread', label: 'مفرود' });

  const has3DBookPair =
    project?.layoutType === 'front_back_pair' &&
    Boolean(project.views.front) &&
    Boolean(project.views.back);
  const show3DFlipStage =
    has3DBookPair && (activeViewTab === 'front' || activeViewTab === 'back');
  const isFbProfile = project?.subtype === 'fb-profile';

  const currentView = project
    ? (activeViewTab === 'front' && project.views.front) ||
      (activeViewTab === 'back' && project.views.back) ||
      (activeViewTab === 'spread' && project.views.spread) ||
      project.views.main
    : null;

  const categoryLabel = project ? getCleanCategoryLabel(project.category, project.subtype) : '';
  const whatsappUrl = project
    ? buildWhatsAppUrl(
        `أهلاً يا فابيو، عجبني شغل (${categoryLabel}) وكنت حابب أطلب حاجة شبهه.`
      )
    : '';

  return (
    <LazyMotion features={loadDomMax}>
      <AnimatePresence>
        {project && currentView && (
          <m.div
            key="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={categoryLabel}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#04050B]/95 px-3 backdrop-blur-md sm:p-5 md:bg-[#04050B]/92 md:backdrop-blur-xl"
            style={{
              paddingTop: 'max(0.75rem, env(safe-area-inset-top, 0px))',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
            }}
          >
            {/* Top Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-[1720px] items-center justify-between gap-2 sm:gap-3"
            >
              <div className="no-scrollbar flex max-w-[calc(100%-104px)] items-center gap-1.5 overflow-x-auto sm:max-w-none sm:gap-2">
                {viewTabs.length > 1 && (
                  <LiquidGlass className="shrink-0 rounded-full p-1" interactiveSheen={false}>
                    <div className="flex items-center gap-1">
                      {viewTabs.map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveViewTab(tab.key)}
                          className={`${PILL_BTN_BASE} ${
                            activeViewTab === tab.key
                              ? 'bg-[#2563EB] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34)]'
                              : 'text-slate-200 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </LiquidGlass>
                )}

                {show3DFlipStage && (
                  <LiquidGlass className="shrink-0 rounded-full" interactiveSheen={false}>
                    <button
                      type="button"
                      onClick={() => setActiveViewTab((cur) => (cur === 'front' ? 'back' : 'front'))}
                      className="press-tactile font-ar-body inline-flex min-h-[44px] whitespace-nowrap items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-semibold text-sky-200 transition-colors hover:bg-white/10 hover:text-white sm:gap-2 sm:px-4 sm:text-[14px]"
                    >
                      <RotateCw className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                      <span>اقلب 3D</span>
                    </button>
                  </LiquidGlass>
                )}

                {isFbProfile && (
                  <LiquidGlass className="shrink-0 rounded-full p-1" interactiveSheen={false}>
                    <div className="flex items-center gap-1">
                      {PROFILE_SHAPES.map((shape) => (
                        <button
                          key={shape.key}
                          type="button"
                          onClick={() => setProfileShape(shape.key)}
                          className={`${PILL_BTN_BASE} ${
                            profileShape === shape.key
                              ? 'bg-[#2563EB] text-white'
                              : 'text-slate-200 hover:text-white'
                          }`}
                        >
                          {shape.label}
                        </button>
                      ))}
                    </div>
                  </LiquidGlass>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <LiquidGlass className="rounded-full" interactiveSheen={false}>
                  <button
                    type="button"
                    onClick={toggleTapZoom}
                    aria-label={isZoomed ? 'تصغير الصورة' : 'تكبير الصورة'}
                    className="press-tactile inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-white hover:bg-white/12"
                  >
                    {isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
                  </button>
                </LiquidGlass>

                <LiquidGlass className="rounded-full" interactiveSheen={false}>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="إغلاق"
                    className="press-tactile inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-white hover:bg-white/12"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </LiquidGlass>
              </div>
            </div>

            {/* Centered Artwork Stage */}
            <m.div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleStageTouchStart}
              onTouchMove={handleStageTouchMove}
              onTouchEnd={handleStageTouchEnd}
              drag={prefersReduced || isZoomed ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={handleSwipeEnd}
              className="relative flex flex-1 min-h-0 items-center justify-center overflow-hidden py-3 sm:px-14"
              style={{ perspective: 1600, touchAction: isZoomed ? 'none' : 'pan-y' }}
            >
              <div
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition:
                    pinchStartDistRef.current || panStartRef.current
                      ? 'none'
                      : 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
                className="flex max-h-full max-w-full items-center justify-center"
              >
                {show3DFlipStage && project.views.front && project.views.back ? (
                  <m.div
                    key={`${project.id}-3d-book`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1, rotateY: activeViewTab === 'back' ? 180 : 0 }}
                    transition={{
                      rotateY: { type: 'spring', stiffness: 155, damping: 20, mass: 0.85 },
                      opacity: { duration: 0.24 },
                      scale: { type: 'spring', bounce: 0, duration: 0.34 },
                    }}
                    onClick={() => {
                      if (!isZoomed) {
                        setActiveViewTab((cur) => (cur === 'front' ? 'back' : 'front'));
                      }
                    }}
                    title="اضغط لقلب الغلاف 3D"
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative flex max-h-[70dvh] cursor-pointer items-center justify-center sm:max-h-[76vh]"
                  >
                    <div style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
                      <img
                        src={project.views.front.full}
                        alt={`${categoryLabel} — Front`}
                        width={project.views.front.fullWidth}
                        height={project.views.front.fullHeight}
                        decoding="async"
                        draggable={false}
                        className="max-h-[70dvh] max-w-full rounded-2xl border border-white/15 object-contain shadow-[0_32px_96px_rgba(0,0,0,0.9)] sm:max-h-[76vh]"
                      />
                    </div>
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <img
                        src={project.views.back.full}
                        alt={`${categoryLabel} — Back`}
                        width={project.views.back.fullWidth}
                        height={project.views.back.fullHeight}
                        decoding="async"
                        draggable={false}
                        className="max-h-[70dvh] max-w-full rounded-2xl border border-white/15 object-contain shadow-[0_32px_96px_rgba(0,0,0,0.9)] sm:max-h-[76vh]"
                      />
                    </div>
                  </m.div>
                ) : (
                  <AnimatePresence mode="wait">
                    <m.img
                      key={`${currentView.full}-${profileShape}`}
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                      transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
                      src={currentView.full}
                      alt={categoryLabel}
                      width={currentView.fullWidth}
                      height={currentView.fullHeight}
                      decoding="async"
                      draggable={false}
                      onClick={handleImageTap}
                      onDoubleClick={toggleTapZoom}
                      className={`max-h-[72dvh] max-w-full object-contain shadow-[0_32px_96px_rgba(0,0,0,0.88)] sm:max-h-[78vh] ${
                        isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                      } ${
                        isFbProfile && profileShape === 'circle'
                          ? 'aspect-square rounded-full border border-white/22'
                          : 'rounded-2xl'
                      }`}
                    />
                  </AnimatePresence>
                )}
              </div>
            </m.div>

            {/* Bottom Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex w-full max-w-[860px] justify-center"
            >
              <LiquidGlass className="w-full rounded-full px-2 py-1.5 sm:px-4 sm:py-2">
                <div className="flex flex-nowrap items-center justify-between gap-2 sm:gap-3">
                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    {projectList.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => stepProject(-1)}
                          aria-label="السابق"
                          className="press-tactile inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-white/14 bg-white/[0.06] text-white hover:bg-white/16"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepProject(1)}
                          aria-label="التالي"
                          className="press-tactile inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-white/14 bg-white/[0.06] text-white hover:bg-white/16"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                      </>
                    )}
                    <span className="font-en-ui hidden px-2 text-[15px] font-bold text-white sm:inline">
                      {categoryLabel}
                    </span>
                    {projectList.length > 1 && (
                      <span
                        dir="ltr"
                        className="font-en-ui tabular-nums whitespace-nowrap px-0.5 text-[12px] font-bold text-[#38BDF8] sm:px-1 sm:text-[13px]"
                      >
                        {String(curIdx + 1).padStart(2, '0')}/{String(projectList.length).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press-tactile font-ar-body group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-l from-[#2563EB] to-[#0EA5E9] px-3.5 py-2 text-[13px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.38)] hover:brightness-110 sm:px-5 sm:text-[15px]"
                  >
                    <span className="sm:hidden">اطلب شبهه</span>
                    <span className="hidden sm:inline">اطلب شغل شبهه على واتساب</span>
                    <ArrowUpLeft
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </LiquidGlass>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}
