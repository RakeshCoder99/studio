"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const ConfettiPiece = ({ style }: { style: React.CSSProperties }) => {
  const variants = {
    initial: {
      opacity: 1,
      y: -100,
      rotate: Math.random() * 360,
    },
    animate: {
      opacity: [1, 1, 0],
      y: [0, 200, window.innerHeight + 100],
      x: Math.random() * window.innerWidth - window.innerWidth / 2,
      rotate: [Math.random() * 360, Math.random() * 360, Math.random() * 360],
      transition: {
        duration: Math.random() * 3 + 2,
        ease: 'easeOut',
      },
    },
  };

  return (
    <motion.div
      style={style}
      variants={variants}
      initial="initial"
      animate="animate"
      className="absolute w-3 h-3 rounded-full"
    />
  );
};

const Confetti = () => {
  const [pieces, setPieces] = useState<React.ReactNode[]>([]);
  const colors = ['#ffbe0b', '#fb5607', '#ff006e', '#8338ec', '#3a86ff'];

  useEffect(() => {
    // Generate confetti only on the client
    const newPieces = Array.from({ length: 150 }).map((_, i) => (
      <ConfettiPiece
        key={i}
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100 - 100}%`,
          backgroundColor: colors[i % colors.length],
          animationDelay: `${Math.random() * 2}s`
        }}
      />
    ));
    setPieces(newPieces);
  }, []);

  if(!pieces.length) return null;

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden z-50 pointer-events-none">
      {pieces}
    </div>
  );
};

export default Confetti;
