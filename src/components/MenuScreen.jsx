function MenuScreen({
  maxGuesses,
  onMaxGuessesChange,
  onStartGame,
  loading,
  errorMessage,
}) {
  return (
    <section className="panel menu-panel">
      <h1>GuessWord</h1>

      <label className="field" htmlFor="guess-count">
        <span>Guesses</span>
        <select
          id="guess-count"
          value={maxGuesses}
          onChange={(event) => onMaxGuessesChange(Number(event.target.value))}
        >
          <option value={4}>4 turns</option>
          <option value={5}>5 turns</option>
          <option value={6}>6 turns</option>
          <option value={7}>7 turns</option>
        </select>
      </label>

      {errorMessage ? <p className="inline-alert">{errorMessage}</p> : null}

      <button className="primary-button" onClick={onStartGame} disabled={loading}>
        {loading ? 'Starting…' : 'Start New Game'}
      </button>
    </section>
  );
}

export default MenuScreen;
