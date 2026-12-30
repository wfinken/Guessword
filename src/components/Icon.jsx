const PATHS = {
  soundOn: 'M4 9v6h4l5 4V5L8 9H4Zm12-1.5a6 6 0 0 1 0 9M18.5 5a9.5 9.5 0 0 1 0 14',
  soundOff: 'M4 9v6h4l5 4V5L8 9H4Zm12.5.5 5 5m0-5-5 5',
  help: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4m0 3.5v.1',
  stats: 'M5 20v-7m7 7V4m7 16v-10',
  close: 'M6 6l12 12M18 6 6 18',
  erase: 'M9 6h11v12H9l-6-6 6-6Zm3.5 4 4 4m0-4-4 4',
};

function Icon({ name }) {
  return (
    <svg aria-hidden="true" className="icon" viewBox="0 0 24 24">
      <path d={PATHS[name]} />
    </svg>
  );
}

export default Icon;
