'use client';

import { useRef, useState } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-accent via-accent-hover to-primary"
    />
  );
}

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  enabled?: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export function SplitText({
  text,
  className = '',
  delay = 0,
  stagger = 0.045,
  immediate = false,
  enabled = true,
  as = 'h2',
}: SplitTextProps) {
  const ref = useRef<HTMLHeadingElement | HTMLParagraphElement | HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: false, amount: 0.15 });
  const visible = enabled && (immediate || inView);
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={className}
      aria-label={text}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="mr-[0.26em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '115%', opacity: 0, rotateZ: 1.2 }}
            animate={
              visible
                ? { y: '0%', opacity: 1, rotateZ: 0 }
                : { y: '115%', opacity: 0, rotateZ: 1.2 }
            }
            transition={{
              duration: 0.68,
              delay: visible ? delay + idx * stagger : 0,
              ease: EASE_EDITORIAL,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

interface RevealParagraphProps {
  sentences: string[];
  className?: string;
  delay?: number;
  immediate?: boolean;
  enabled?: boolean;
}

export function RevealParagraph({
  sentences,
  className = '',
  delay = 0.12,
  immediate = false,
  enabled = true,
}: RevealParagraphProps) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const inView = useInView(ref, { once: false, amount: 0.15 });
  const visible = enabled && (immediate || inView);

  return (
    <p ref={ref} className={className}>
      {sentences.map((sentence, idx) => (
        <span key={idx} className="mr-[0.3em] inline-block overflow-hidden align-bottom last:mr-0">
          <motion.span
            className="inline-block"
            initial={{ y: '100%', opacity: 0 }}
            animate={visible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
            transition={{
              duration: 0.65,
              delay: visible ? delay + idx * 0.1 : 0,
              ease: EASE_EDITORIAL,
            }}
          >
            {sentence}
          </motion.span>
        </span>
      ))}
    </p>
  );
}

interface RevealObjectProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  immediate?: boolean;
}

export function RevealObject({
  children,
  className = '',
  delay = 0,
  y = 28,
  immediate = false,
}: RevealObjectProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale: 0.975, filter: 'blur(6px)' }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' } }
        : {
            whileInView: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
            viewport: { once: false, amount: 0.12 },
          })}
      transition={{ duration: 0.72, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
}

export function SpotlightCard({ children, className = '' }: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 50, y: 50, visible: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPos((p) => ({ ...p, visible: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.visible ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, var(--spotlight-rgba), transparent 65%)`,
        }}
      />
      {children}
    </div>
  );
}

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
}

export function MagneticButton({
  children,
  className = '',
  href,
  target,
  rel,
  onClick,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    setOffset({ x, y });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      whileTap={{ scale: 0.96 }}
      className="inline-block"
    >
      {href ? (
        <a href={href} target={target} rel={rel} onClick={onClick} className={className}>
          {children}
        </a>
      ) : (
        <button type={type} onClick={onClick} className={className}>
          {children}
        </button>
      )}
    </motion.div>
  );
}

function ScrubWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className="mr-[0.26em] inline-block">
      {word}
    </motion.span>
  );
}

export function ScrollHighlightManifesto({ text }: { text: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'end 0.58'],
  });

  const words = text.split(' ');

  return (
    <div ref={containerRef} className="relative">
      <p className="text-2xl font-medium leading-[1.35] tracking-[-0.025em] text-primary sm:text-4xl md:text-[2.75rem]">
        {words.map((word, idx) => {
          const start = idx / words.length;
          const end = Math.min(1, start + 1.4 / words.length);
          return (
            <ScrubWord
              key={`${word}-${idx}`}
              word={word}
              progress={scrollYProgress}
              range={[start, end]}
            />
          );
        })}
      </p>
    </div>
  );
}
