import { useState } from 'react';

const COLORS = ['#ffc233', '#19c9a3', '#e5316f', '#fff6e6', '#ff8a3d'];

function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 70 }, (_, index) => ({
      left: `${Math.random() * 100}%`,
      background: COLORS[index % COLORS.length],
      borderRadius: index % 3 === 0 ? '50%' : '2px',
      animationDelay: `${Math.random() * 0.9}s`,
      animationDuration: `${2.2 + Math.random() * 1.8}s`,
      '--drift': `${Math.random() * 240 - 120}px`,
      '--spin': `${Math.random() * 1400 - 700}deg`,
    })),
  );

  return (
    <div aria-hidden="true" className="confetti">
      {pieces.map((style, index) => (
        <i key={index} style={style} />
      ))}
    </div>
  );
}

export default Confetti;
