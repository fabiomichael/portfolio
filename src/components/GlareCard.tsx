import type { ReactNode, MouseEvent } from 'react';
import { useRef } from 'react';
import { isFinePointer, prefersReducedMotion } from '../utils/pointer';

interface GlareCardProps {
  children: ReactNode;
  className?: string;
  bottomBleed?: boolean;
  tilt?: boolean;
  maxTilt?: number;
  onClick?: () => void;
  ariaLabel?: string;
}

export function GlareCard({
  children,
  className = '',
  bottomBleed = false,
  tilt = false,
  maxTilt = 6,
  onClick,
  ariaLabel,
}: GlareCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !isFinePointer()) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);

    if (tilt && !prefersReducedMotion()) {
      const nx = (x / rect.width) * 2 - 1;
      const ny = (y / rect.height) * 2 - 1;
      const rx = -ny * maxTilt;
      const ry = nx * maxTilt;
      el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
    }
  };

  const handleMouseLeave = () => {
    if (tilt && ref.current) {
      ref.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={tilt ? handleMouseLeave : undefined}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={
        tilt
          ? {
              transition:
                'transform 260ms cubic-bezier(0.23, 1, 0.32, 1), border-color 260ms cubic-bezier(0.23, 1, 0.32, 1)',
            }
          : undefined
      }
      className={`glare-card overflow-hidden ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {bottomBleed && <span aria-hidden="true" className="bento-bottom-bleed" />}
      <span aria-hidden="true" className="glare-card-spotlight" />
      <span aria-hidden="true" className="glare-card-border-glow" />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
