const finePointerMq =
  typeof window !== 'undefined'
    ? window.matchMedia('(hover: hover) and (pointer: fine)')
    : null;

const coarsePointerMq =
  typeof window !== 'undefined' ? window.matchMedia('(pointer: coarse)') : null;

const reducedMotionMq =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

export function isFinePointer(): boolean {
  return finePointerMq?.matches ?? false;
}

export function isCoarsePointer(): boolean {
  return coarsePointerMq?.matches ?? false;
}

export function isMobileOrTouch(): boolean {
  if (typeof window === 'undefined') return false;
  return isCoarsePointer() || window.innerWidth < 768;
}

export function prefersReducedMotion(): boolean {
  return reducedMotionMq?.matches ?? false;
}

export const loadDomMax = () =>
  import('framer-motion').then((mod) => mod.domMax);
