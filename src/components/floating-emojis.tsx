import { memo } from 'react';

const EMOJIS = ['🚀', '⚡', '📊', '🎯', '💡', '🧠', '⭐', '🎉'];

const FloatingEmojis = () => {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      {EMOJIS.map((emoji, index) => (
        <span
          key={index}
          className="absolute text-4xl opacity-20"
          style={{
            left: `${Math.random() * 90}%`,
            top: `${Math.random() * 90}%`,
            animation: `float ${5 + Math.random() * 5}s ease-in-out infinite alternate`,
            animationDelay: `${Math.random() * 2}s`,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
};

export default memo(FloatingEmojis);
