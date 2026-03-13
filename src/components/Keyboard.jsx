const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL'];

function Keyboard({ keyStates, onLetter, onBackspace, onSubmit, disabled }) {
  return (
    <div className="keyboard" aria-label="On-screen keyboard">
      {KEYBOARD_ROWS.map((row, index) => (
        <div className={`keyboard-row keyboard-row--letters keyboard-row--${index + 1}`} key={row}>
          {row.split('').map((letter) => (
            <button
              className={`key key--${keyStates[letter] ?? 'idle'}`}
              disabled={disabled}
              key={letter}
              onClick={() => onLetter(letter)}
              type="button"
            >
              {letter}
            </button>
          ))}
        </div>
      ))}
      <div className="keyboard-row keyboard-row--actions">
        <button className="key key--action" disabled={disabled} onClick={onBackspace} type="button">
          Delete
        </button>
        <div className="keyboard-row keyboard-row--bottom-letters">
          {'ZXCVBNM'.split('').map((letter) => (
            <button
              className={`key key--${keyStates[letter] ?? 'idle'}`}
              disabled={disabled}
              key={`${letter}-bottom`}
              onClick={() => onLetter(letter)}
              type="button"
            >
              {letter}
            </button>
          ))}
        </div>
        <button className="key key--action" disabled={disabled} onClick={onSubmit} type="button">
          Enter
        </button>
      </div>
    </div>
  );
}

export default Keyboard;
