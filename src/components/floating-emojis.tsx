import { memo, useState, useEffect } from 'react';

const EMOJIS = ['🚀', '⚡', '📊', '🎯', '💡', '🧠', '⭐', '🎉'];

const FloatingEmojis = () => {
  const [styles, setStyles] = useState<React.CSSProperties[]>([]);

  useEffect(() => {
    // Generate styles only on the client-side to avoid hydration mismatch
    setStyles(
      EMOJIS.map(() => ({
        left: `${Math.random() * 90}%`,
        top: `${Math.random() * 90}%`,
        animation: `float ${5 + Math.random() * 5}s ease-in-out infinite alternate`,
        animationDelay: `${Math.random() * 2}s`,
      }))
    );
  }, []);

  if (styles.length === 0) {
    // Render nothing on the server and initial client render
    return null;
  }

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      {EMOJIS.map((emoji, index) => (
        <span
          key={index}
          className="absolute text-4xl opacity-20"
          style={styles[index]}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
};

export default memo(FloatingEmojis);
