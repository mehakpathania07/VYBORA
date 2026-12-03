import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

function useFinePointer(): boolean {
  const [isFine, setIsFine] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setIsFine(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  return isFine;
}

export function MouseAuraAndCursor({ darkMode = false }: { darkMode?: boolean }) {
  const isFinePointer = useFinePointer();
  const shouldReduceMotion = useReducedMotion();
  const enabled = isFinePointer && !shouldReduceMotion;

  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);

  const cursorX = useSpring(rawX, { stiffness: 700, damping: 42, mass: 0.35 });
  const cursorY = useSpring(rawY, { stiffness: 700, damping: 42, mass: 0.35 });

  const trailX = useSpring(rawX, { stiffness: 210, damping: 28, mass: 0.7 });
  const trailY = useSpring(rawY, { stiffness: 210, damping: 28, mass: 0.7 });

  const [hoveredInteractive, setHoveredInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('vybora-custom-cursor');
      return;
    }

    document.body.classList.add('vybora-custom-cursor');

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      if (target) {
        const clickable = target.closest(
          'a, button, [role="button"], input, select, textarea, [data-cursor="interactive"]'
        );
        setHoveredInteractive(Boolean(clickable));
      }
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      document.body.classList.remove('vybora-custom-cursor');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [enabled, rawX, rawY, visible]);

  const lightSpotlight = useMotionTemplate`radial-gradient(560px circle at ${trailX}px ${trailY}px, rgba(167, 139, 250, 0.14), rgba(255, 107, 138, 0.06) 38%, transparent 72%)`;
  const darkSpotlight = useMotionTemplate`radial-gradient(640px circle at ${trailX}px ${trailY}px, rgba(167, 139, 250, 0.22), rgba(255, 107, 138, 0.12) 40%, transparent 74%)`;

  if (!enabled) return null;

  return (
    <>
      {/* Ambient Cursor-Following Radial Lighting */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background: darkMode ? darkSpotlight : lightSpotlight,
        }}
      />

      {/* Glowing Trailing Halo */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,border-color,background-color] duration-200"
        style={{
          x: trailX,
          y: trailY,
          opacity: visible ? 1 : 0,
          width: hoveredInteractive ? 44 : 28,
          height: hoveredInteractive ? 44 : 28,
          borderColor: hoveredInteractive
            ? 'rgba(255, 107, 138, 0.85)'
            : 'rgba(167, 139, 250, 0.7)',
          backgroundColor: hoveredInteractive
            ? 'rgba(167, 139, 250, 0.12)'
            : 'rgba(167, 139, 250, 0.04)',
          boxShadow: hoveredInteractive
            ? '0 0 24px rgba(255, 107, 138, 0.28)'
            : '0 0 18px rgba(167, 139, 250, 0.22)',
          scale: pressed ? 0.82 : 1,
        }}
      />

      {/* Crisp Center Cursor Dot */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[95] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          x: cursorX,
          y: cursorY,
          opacity: visible ? 1 : 0,
          backgroundColor: hoveredInteractive ? '#FF6B8A' : '#A78BFA',
          scale: pressed ? 1.5 : 1,
        }}
      />
    </>
  );
}

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  children: React.ReactNode;
}

export function MagneticButton({
  strength = 0.26,
  children,
  className = '',
  onClick,
  ...rest
}: MagneticButtonProps) {
  const isFinePointer = useFinePointer();
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLButtonElement | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 20 });
  const springY = useSpring(y, { stiffness: 320, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isFinePointer || shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      style={isFinePointer && !shouldReduceMotion ? { x: springX, y: springY } : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={className}
      {...(rest as any)}
    >
      {children}
    </motion.button>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

export function TiltSurface({ children, className = '' }: TiltCardProps) {
  const isFinePointer = useFinePointer();
  const shouldReduceMotion = useReducedMotion();
  const enabled = isFinePointer && !shouldReduceMotion;
  const ref = useRef<HTMLDivElement | null>(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const smoothRotateX = useSpring(rotateX, { stiffness: 260, damping: 26 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 260, damping: 26 });

  const sheenBackground = useMotionTemplate`radial-gradient(280px circle at ${sheenX}% ${sheenY}%, rgba(167, 139, 250, 0.14), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * 7);
    rotateY.set((px - 0.5) * 7);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    sheenX.set(50);
    sheenY.set(50);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        enabled
          ? {
              transformPerspective: 1000,
              rotateX: smoothRotateX,
              rotateY: smoothRotateY,
            }
          : undefined
      }
      className={`relative ${className}`}
    >
      {children}
      {enabled && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: sheenBackground }}
        />
      )}
    </motion.div>
  );
}
