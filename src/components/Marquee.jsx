/** A sign housing with a frame of light bulbs. `lit` makes the bulbs chase. */
function Marquee({ children, className = '', lit = false }) {
  return (
    <div className={`marquee ${lit ? 'marquee--chase' : ''} ${className}`}>
      {['top', 'right', 'bottom', 'left'].map((side) => (
        <span aria-hidden="true" className={`bulbs bulbs--${side}`} key={side} />
      ))}
      <div className="marquee-face">{children}</div>
    </div>
  );
}

export default Marquee;
