# GuessWord

![A bulb-lit GuessWord sign beside Mike, a cartoon microphone](public/og.jpg)

A five-letter word game staged as a 1970s TV game show, with Mike the talking microphone as your host. Built with React 19 and Vite. It runs entirely in the browser, with no backend.

Play it at [guessword.williamfinken.com](https://guessword.williamfinken.com).

## Quickstart

Start a development server locally to try out or modify the game.

**Prerequisites:** Node.js and npm.

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

After starting the server, open the provided local URL in your browser to start playing.

Run the tests for the game rules with `npm test`.

## Features

- **Today's show:** one word a day, the same for everybody, with six guesses and a streak to protect. It changes at midnight, local time.
- **Free play:** as many games as you like, with four to seven guesses. Secrets come from everyday words or from almost the whole dictionary.
- **Challenge a friend:** finish a free play game to get a link that sets someone else the same word.
- **Hard mode:** letters you have found must be used in every later guess.
- **Lifeline:** once a game, reveal a letter in its spot.
- **The replay:** see how many words were still possible after each guess.
- **Saved progress:** unfinished games, settings and records are kept in the browser's local storage.
- **Accessible clues:** tiles use a star and a ring as well as colour, clues are announced to screen readers, and animation is off when the system asks for reduced motion.

## How It Works

- `shared/words.json` holds the 5,757 accepted guesses, ordered roughly from common to obscure.
- `src/lib/words.js` builds the pools of secret words and picks the daily word. Slurs and crude words are accepted as guesses but are never the secret. **Changing the everyday pool or the shuffle seed changes every daily word.**
- `src/lib/game.js` has the rules: scoring, hard mode, lifelines and counting the words that still fit.
- `src/lib/share.js` writes shared results and challenge links. Links scramble the word so it can't be read at a glance, but this is not encryption. The daily word can also be found by reading the code.

## Production

To build an optimized production version of the application:

```bash
# Create a production build in the dist/ folder
npm run build

# Preview the built version locally
npm run preview
```

## Deployment

The repository is configured for deployment as a Cloudflare Workers static asset project using `wrangler.jsonc`. To deploy your own copy to a custom domain, add a `routes` entry like the one in `example.wrangler.toml`. If you host it elsewhere, also update the `guessword.williamfinken.com` addresses in `index.html`.

To deploy:
```bash
# Deploy using Wrangler
npx wrangler deploy
```
