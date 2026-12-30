import { useEffect, useRef } from 'react';
import Icon from './Icon';

function Dialog({ children, className = '', onClose, title }) {
  const ref = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    if (!ref.current.open) {
      ref.current.showModal();
    }
    // Not a button, so an Enter meant for the board cannot press something.
    titleRef.current.focus();
  }, []);

  return (
    <dialog
      aria-labelledby="dialog-title"
      className={`dialog ${className}`}
      onClick={(event) => event.target === ref.current && ref.current.close()}
      onClose={onClose}
      ref={ref}
    >
      <div className="dialog-body">
        <button
          aria-label="Close"
          className="icon-button dialog-close"
          onClick={() => ref.current.close()}
          type="button"
        >
          <Icon name="close" />
        </button>
        <h2 id="dialog-title" ref={titleRef} tabIndex={-1}>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}

export default Dialog;
