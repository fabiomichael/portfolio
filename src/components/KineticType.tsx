import { useRef } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { isMobileOrTouch, prefersReducedMotion } from '../utils/pointer';

gsap.registerPlugin(ScrollTrigger);

interface DisplayRevealProps {
  text: string;
  lang: 'ar' | 'en';
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  id?: string;
}

export function DisplayReveal({
  text,
  lang,
  as = 'div',
  className = '',
  style,
  delay = 0,
  id,
}: DisplayRevealProps) {
  const prefersReduced = useReducedMotion();
  const isMobile = isMobileOrTouch();
  const MotionTag = m[as] as typeof m.div;

  return (
    <MotionTag
      id={id}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      initial={prefersReduced ? false : { opacity: 0.01, y: isMobile ? 12 : 22 }}
      whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      viewport={isMobile ? { once: true, amount: 0.05, margin: '60px 0px' } : { once: true, amount: 0.1 }}
      transition={{
        duration: isMobile ? 0.38 : 0.62,
        delay: isMobile ? 0 : delay,
        ease: [0.23, 1, 0.32, 1],
      }}
      className={className}
      style={style}
    >
      {text}
    </MotionTag>
  );
}

interface HandDrawnStrokeProps {
  variant: 'double-underline' | 'underline' | 'arrow-down-left';
  className?: string;
  color?: string;
  secondaryColor?: string;
  immediate?: boolean;
  delay?: number;
}

export function HandDrawnStroke({
  variant,
  className = '',
  color = '#22D3EE',
  secondaryColor = '#818CF8',
  immediate = false,
  delay = 0.25,
}: HandDrawnStrokeProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = svgRef.current;
      if (!svg) return;
      const paths = svg.querySelectorAll<SVGPathElement>('path');
      const reduced = prefersReducedMotion() || isMobileOrTouch();

      paths.forEach((p, idx) => {
        if (reduced) {
          return;
        }
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        const anim: gsap.TweenVars = {
          strokeDashoffset: 0,
          duration: 0.88,
          delay: delay + idx * 0.15,
          ease: 'power3.out',
        };
        if (!immediate) {
          anim.scrollTrigger = {
            trigger: svg,
            start: 'top 92%',
            once: true,
          };
        }
        gsap.to(p, anim);
      });
    },
    { scope: svgRef, dependencies: [variant, immediate, delay] }
  );

  if (variant === 'double-underline') {
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 280 28"
        fill="none"
        aria-hidden="true"
        className={`overflow-visible ${className}`}
      >
        <path
          d="M6 12C76 3.5 198 2.5 274 11.5"
          stroke={color}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M28 22.5C102 15 198 14.5 258 20.5"
          stroke={secondaryColor}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === 'underline') {
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 260 22"
        fill="none"
        aria-hidden="true"
        className={`overflow-visible ${className}`}
      >
        <path
          d="M4 15.5C60 5.5 182 4 256 12.8"
          stroke={color}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 76 58"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible ${className}`}
    >
      <path
        d="M68 6C52 10 26 22 18 48"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M10 38L17.5 50L29 41.5"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RollText({
  children,
  className = '',
}: {
  children: string;
  className?: string;
}) {
  return (
    <span className={`roll-viewport ${className}`}>
      <span className="roll-primary">{children}</span>
      <span className="roll-clone" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
