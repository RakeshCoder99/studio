"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const CustomCursor = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [cursorVariant, setCursorVariant] = useState('default');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const mouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseEnter = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest('button, a, input, [role="button"], label[for]')) {
            setCursorVariant('hover');
        }
    }

    const handleMouseLeave = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest('button, a, input, [role="button"], label[for]')) {
            setCursorVariant('default');
        }
    }

    window.addEventListener('mousemove', mouseMove);
    window.addEventListener('mouseover', handleMouseEnter);
    window.addEventListener('mouseout', handleMouseLeave);


    return () => {
      window.removeEventListener('mousemove', mouseMove);
      window.removeEventListener('mouseover', handleMouseEnter);
      window.removeEventListener('mouseout', handleMouseLeave);
    };
  }, []);

  const variants = {
    default: {
      x: mousePosition.x - 8,
      y: mousePosition.y - 8,
      height: 16,
      width: 16,
      backgroundColor: 'hsl(var(--primary))',
      mixBlendMode: 'difference'
    },
    hover: {
        x: mousePosition.x - 24,
        y: mousePosition.y - 24,
        height: 48,
        width: 48,
        backgroundColor: 'hsl(var(--accent))',
        mixBlendMode: 'difference'
    }
  };

  if (!isClient) {
    return null;
  }

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-4 h-4 rounded-full pointer-events-none z-[9999]"
        variants={variants}
        animate={cursorVariant}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
       <motion.div
        className="fixed top-0 left-0 w-8 h-8 rounded-full pointer-events-none z-[9999] border-2 border-primary"
        style={{
            x: mousePosition.x - 16,
            y: mousePosition.y - 16,
        }}
        animate={{
            opacity: cursorVariant === 'hover' ? 0 : 1,
            scale: cursorVariant === 'hover' ? 1.5 : 1
        }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      />
    </>
  );
};

export default CustomCursor;
