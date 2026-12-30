const SWOOSH = 'M-300 980 H620 a250 250 0 0 0 250 -250 V420 a260 260 0 0 1 260 -260 H2000';

// Nested strokes of one path make the parallel stripes of a 1970s studio wall.
const STRIPES = [
  [470, '#ff8a3d'],
  [350, '#ffc233'],
  [230, '#e5316f'],
  [110, '#8d1d5f'],
];

function Backdrop() {
  return (
    <svg
      aria-hidden="true"
      className="backdrop"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1600 1000"
    >
      {STRIPES.map(([width, color]) => (
        <path d={SWOOSH} fill="none" key={color} stroke={color} strokeWidth={width} />
      ))}
    </svg>
  );
}

export default Backdrop;
