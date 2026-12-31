import { m, useReducedMotion } from 'framer-motion';

interface TypoBadge3DProps {
  label: string;
  className?: string;
  immediate?: boolean;
  delay?: number;
  rotateDeg?: number;
}

/**
 * Tilted 3D Double-Layer Tactile Pill Badge + 4-Point Sparkle Accent
 * Directly honoring image_2ea51d.png, adapted to Sapphire -> Indigo -> Violet palette.
 */
export function TypoBadge3D({
  label,
  className = '',
  immediate = false,
  delay = 0.22,
  rotateDeg = -6,
}: TypoBadge3DProps) {
  const prefersReduced = useReducedMotion();

  const animateProps = immediate
    ? {
        initial: prefersReduced
          ? false
          : { opacity: 0.01, scale: 0.86, rotate: rotateDeg - 4, y: 10 },
        animate: { opacity: 1, scale: 1, rotate: rotateDeg, y: 0 },
      }
    : {
        initial: prefersReduced
          ? { opacity: 1, rotate: rotateDeg }
          : { opacity: 0.01, scale: 0.86, rotate: rotateDeg - 4, y: 12 },
        whileInView: { opacity: 1, scale: 1, rotate: rotateDeg, y: 0 },
        viewport: { once: true, amount: 0.2 },
      };

  return (
    <m.div
      dir="ltr"
      {...animateProps}
      whileHover={prefersReduced ? undefined : { scale: 1.07, rotate: rotateDeg + 2 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay }}
      className={`inline-flex select-none items-center gap-1.5 ${className}`}
    >
      {/* Outer Translucent Frosted Glass Housing */}
      <span
        className="inline-flex rounded-[1.05em] p-[0.28em] md:backdrop-blur-md"
        style={{
          background:
            'linear-gradient(145deg, rgba(165, 180, 252, 0.32) 0%, rgba(99, 102, 241, 0.22) 55%, rgba(59, 130, 246, 0.24) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.28)',
          boxShadow:
            'inset 0 1px 1px rgba(255, 255, 255, 0.38), 0 14px 28px -8px rgba(4, 5, 12, 0.88), 0 6px 20px -6px rgba(99, 102, 241, 0.5)',
        }}
      >
        {/* Inner Sculpted Glossy 3D Capsule */}
        <span
          className="font-en-ui inline-flex items-center whitespace-nowrap rounded-[0.78em] px-[0.95em] py-[0.24em] text-[clamp(0.72rem,0.95vw,0.94rem)] font-bold leading-none tracking-[0.02em] text-white"
          style={{
            background:
              'linear-gradient(135deg, #3B82F6 0%, #6366F1 55%, #7C3AED 100%)',
            boxShadow:
              'inset 0 2px 3px rgba(255, 255, 255, 0.52), inset 0 -3px 6px rgba(10, 12, 32, 0.65), 0 4px 10px rgba(10, 12, 32, 0.55)',
          }}
        >
          {label}
        </span>
      </span>

      {/* Custom SVG 4-Point Sparkle Accent (Twinkling Beside Badge) */}
      <m.svg
        viewBox="0 0 36 36"
        className="h-[1.65em] w-[1.65em] shrink-0 -mt-[0.65em]"
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.15, 1], opacity: [0.85, 1, 0.85] }
        }
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M14 2C14.8 9.2 17.2 11.6 24.4 12.4C17.2 13.2 14.8 15.6 14 22.8C13.2 15.6 10.8 13.2 3.6 12.4C10.8 11.6 13.2 9.2 14 2Z"
          fill="#C7D2FE"
        />
        <path
          d="M27.5 18C28 21.5 29.2 22.7 32.8 23.2C29.2 23.7 28 24.9 27.5 28.4C27 24.9 25.8 23.7 22.2 23.2C25.8 22.7 27 21.5 27.5 18Z"
          fill="#38BDF8"
        />
      </m.svg>
    </m.div>
  );
}
