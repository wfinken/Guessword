import Dialog from './Dialog';

const EXAMPLES = [
  ['STAGE', 0, 'correct', 'S is in the word, and in the right spot.'],
  ['LIGHT', 2, 'present', 'G is in the word, but in another spot.'],
  ['PRIZE', 3, 'absent', 'Z is not in the word.'],
];

function HowToDialog({ onClose }) {
  return (
    <Dialog onClose={onClose} title="How to play">
      <p>Guess the secret five-letter word. After each guess, the board lights up with clues.</p>
      <ul className="examples">
        {EXAMPLES.map(([word, lit, state, text]) => (
          <li key={word}>
            <span className="example-word" aria-hidden="true">
              {word.split('').map((letter, index) => (
                <b className={`tile tile--${index === lit ? state : 'empty'}`} key={index}>
                  {letter}
                </b>
              ))}
            </span>
            {text}
          </li>
        ))}
      </ul>
      <dl className="rules">
        <dt>Lifeline</dt>
        <dd>Once a game, Mike will show you one letter in its spot. Your shared result will say so.</dd>
        <dt>Hard mode</dt>
        <dd>Letters you have found must be used in every guess after that.</dd>
        <dt>Challenge a friend</dt>
        <dd>Finish a free play game to get a link that sets a friend the same word.</dd>
      </dl>
    </Dialog>
  );
}

export default HowToDialog;
