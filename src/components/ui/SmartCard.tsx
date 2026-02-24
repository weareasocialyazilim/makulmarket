"use client";

import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface SmartCardProps {
  children: React.ReactNode;
  tilt?: boolean;
  float?: boolean;
  className?: string;
  onClick?: () => void;
}

export default function SmartCard({
  children,
  tilt = true,
  float = true,
  className = '',
  onClick
}: SmartCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // 2026 Subtle 3D Tilt
  const rotateX = useTransform(y, [-100, 100], [8, -8]);
  const rotateY = useTransform(x, [-100, 100], [-8, 8]);
  const scale = useTransform(y, [-100, 100], [1.02, 0.98]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || !tilt) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden rounded-2xl mm-depth-2 ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transformStyle: 'preserve-3d',
        cursor: onClick ? 'pointer' : 'default',
        ...(float && { animation: 'float var(--duration-slow) ease-in-out infinite' })
      }}
      whileHover={onClick ? { scale: 1.02 } : {}}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {tilt ? (
        <motion.div
          style={{
            rotateX,
            rotateY,
            scale,
            transformStyle: 'preserve-3d',
            zIndex: 2
          }}
        >
          {children}
        </motion.div>
      ) : (
        children
      )}

      {/* Subtle gradient overlay - 2026 Soft */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/3 to-accent/5 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </motion.div>
  );
}
