const MOUTHS = {
  idle: <path d="M50 73 Q60 79 70 73" fill="none" stroke="#2a0e33" strokeLinecap="round" strokeWidth="4" />,
  happy: (
    <>
      <path d="M45 68 H75 Q74 87 60 87 Q46 87 45 68Z" fill="#2a0e33" />
      <path d="M52 82 Q60 76 68 82 Q65 87 60 87 Q55 87 52 82Z" fill="#ff6b8b" />
    </>
  ),
  sad: <path d="M50 79 Q60 69 70 79" fill="none" stroke="#2a0e33" strokeLinecap="round" strokeWidth="4" />,
};

const BROWS = {
  idle: 'M38 37 Q44 33 50 36 M70 36 Q76 33 82 37',
  happy: 'M37 34 Q44 27 51 33 M69 33 Q76 27 83 34',
  sad: 'M37 39 Q44 33 51 32 M69 32 Q76 33 83 39',
};

/** Mike, the talking microphone. */
function Host({ mood = 'idle' }) {
  return (
    <svg aria-hidden="true" className={`host host--${mood}`} viewBox="0 0 120 170">
      <defs>
        <linearGradient id="mike-head" x1="0" x2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#c9b3cf" />
        </linearGradient>
        <linearGradient id="mike-body" x1="0" x2="1">
          <stop offset="0" stopColor="#25c7b2" />
          <stop offset="1" stopColor="#0c7f7c" />
        </linearGradient>
        <clipPath id="mike-clip">
          <rect height="94" rx="42" width="84" x="18" y="6" />
        </clipPath>
      </defs>
      <path d="M36 112 H84 L76 170 H44Z" fill="url(#mike-body)" />
      <path d="M52 112 H68 L60 150Z" fill="#fff6e6" />
      <rect fill="url(#mike-head)" height="94" rx="42" width="84" x="18" y="6" />
      <g clipPath="url(#mike-clip)" opacity="0.16" stroke="#2a0e33" strokeWidth="2">
        <path d="M18 18H102M18 28H102M18 92H102M28 6V100M40 6V32M60 6V32M80 6V32M92 6V100M40 88V100M60 88V100M80 88V100" />
      </g>
      <rect fill="#ffc233" height="12" rx="6" width="78" x="21" y="98" />
      <g className="host-eyes">
        <ellipse cx="45" cy="51" fill="#fff" rx="10" ry="11" />
        <ellipse cx="75" cy="51" fill="#fff" rx="10" ry="11" />
        <circle cx="47" cy="53" fill="#2a0e33" r="5.5" />
        <circle cx="73" cy="53" fill="#2a0e33" r="5.5" />
        <circle cx="49" cy="50" fill="#fff" r="1.8" />
        <circle cx="75" cy="50" fill="#fff" r="1.8" />
      </g>
      <path d={BROWS[mood]} fill="none" stroke="#2a0e33" strokeLinecap="round" strokeWidth="4" />
      {MOUTHS[mood]}
      <path d="M60 120 L40 110 V131Z M60 120 L80 110 V131Z" fill="#e5316f" />
      <circle cx="60" cy="120" fill="#8d1d5f" r="5.5" />
    </svg>
  );
}

export default Host;
