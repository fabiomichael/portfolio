import type { ReactNode, MouseEvent } from 'react';
import { useRef } from 'react';
import { m, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { isFinePointer } from '../utils/pointer';

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  className?: string;
  strength?: number;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  href,
  target,
  rel,
  onClick,
  className = '',
  strength = 0.22,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  // Apple-style critically damped spring (bounce: 0, crisp settle)
  const x = useSpring(rawX, { stiffness: 280, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 280, damping: 24, mass: 0.4 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current || !isFinePointer()) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-14, Math.min(14, dx * strength)));
    rawY.set(Math.max(-10, Math.min(10, dy * strength)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const baseClasses = `press-tactile inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full font-semibold ${className}`;

  return (
    <m.div
      ref={ref}
      style={prefersReduced ? undefined : { x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="block w-full sm:inline-block sm:w-auto"
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          aria-label={ariaLabel}
          className={baseClasses}
        >
          {children}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          className={baseClasses}
        >
          {children}
        </button>
      )}
    </m.div>
  );
}
