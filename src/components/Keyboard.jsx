import Icon from './Icon';

const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const STATE_LABELS = {
  correct: ', right spot',
  present: ', wrong spot',
  absent: ', not in the word',
};

function Keyboard({ keyStates, onLetter, onBackspace, onSubmit, ready }) {
  return (
    <div className="keyboard" role="group" aria-label="On-screen keyboard">
      {KEYBOARD_ROWS.map((row, index) => (
        <div className="keyboard-row" key={row}>
          {index === 2 ? (
            <button
              className={`key key--action key--enter${ready ? ' key--ready' : ''}`}
              onClick={onSubmit}
              type="button"
            >
              Enter
            </button>
          ) : null}
          {row.split('').map((letter) => (
            <button
              aria-label={`${letter}${STATE_LABELS[keyStates[letter]] ?? ''}`}
              className={`key key--${keyStates[letter] ?? 'idle'}`}
              key={letter}
              onClick={() => onLetter(letter)}
              type="button"
            >
              {letter}
            </button>
          ))}
          {index === 2 ? (
            <button
              aria-label="Delete"
              className="key key--action"
              onClick={onBackspace}
              type="button"
            >
              <Icon name="erase" />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default Keyboard;
