"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const CustomCursor = () => {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const handleMouseMove = (event: MouseEvent) => {
      setMousePosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[9999] h-80 w-80 rounded-full"
      style={{
        background: 'radial-gradient(circle, rgba(148, 0, 211, 0.2) 0%, rgba(148, 0, 211, 0) 60%)',
      }}
      animate={{
        x: mousePosition.x - 160, // Center the gradient
        y: mousePosition.y - 160,
      }}
      transition={{
        type: 'tween',
        ease: 'backOut',
        duration: 0.1,
      }}
    />
  );
};

export default CustomCursor;
