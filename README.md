# GuessWord

GuessWord is an interactive client-side five-letter word game built with React 19 and Vite.

It provides a fully functional word guessing experience directly in the browser. Players can configure the maximum number of guesses, use physical or on-screen keyboards, and receive immediate feedback on valid dictionary words. It serves as an entertaining game for players and a straightforward implementation reference for developers building browser-based games.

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

## Key Features

- **Client-Side Validation:** The secret word is picked locally at runtime from a vendored dictionary.
- **Configurable Difficulty:** Adjust the maximum number of guesses allowed per game from the main menu.
- **Dynamic Gameplay:** Play using the responsive physical or on-screen virtual keyboard with visual scoring after each guess.
- **Dictionary Lookups:** Verifies guesses against a built-in five-letter word dictionary to ensure valid inputs.

## Architecture & Data

GuessWord is a client-side only React application. The entire game state is managed within the browser without requiring a backend API.

The application vendors its validation and secret word dictionary natively:
- **Dictionary Source:** The valid word list is stored in `shared/words.json`.

## Production

To build an optimized production version of the application:

```bash
# Create a production build in the dist/ folder
npm run build

# Preview the built version locally
npm run preview
```

## Deployment

The repository is configured for deployment as a Cloudflare Workers static asset project using `wrangler.toml`. It automatically targets the custom domain `guessword.williamfinken.com`.

To deploy:
```bash
# Deploy using Wrangler
npx wrangler deploy
```
