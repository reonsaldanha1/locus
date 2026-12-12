import { motion, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from 'motion/react';
import { useRef, type MouseEvent, type ReactNode } from 'react';

interface MagneticButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  strength?: number;
}

/**
 * Interactive button that subtly follows the pointer on hover using spring physics.
 * Automatically respects `prefers-reduced-motion` and falls back cleanly on touch devices.
 */
export function MagneticButton({
  children,
  strength = 0.25,
  className = '',
  onMouseMove,
  onMouseLeave,
  disabled,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 360, damping: 24, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 360, damping: 24, mass: 0.4 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    onMouseMove?.(e);
    if (disabled || prefersReducedMotion || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);

    const maxShift = 8;
    x.set(Math.max(-maxShift, Math.min(maxShift, offsetX * strength)));
    y.set(Math.max(-maxShift, Math.min(maxShift, offsetY * strength)));
  };

  const handleMouseLeave = (e: MouseEvent<HTMLButtonElement>) => {
    onMouseLeave?.(e);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
      whileTap={disabled || prefersReducedMotion ? undefined : { scale: 0.97 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      disabled={disabled}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
