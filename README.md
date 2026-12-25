# Habit City

A 3D habit tracker where daily habits build real landmarks. Vite, React, three.js and Capacitor.

- `src/game`: rules and saved state. Plain TypeScript, no browser, React or Capacitor code.
- `src/scene`: three.js drawing. Reads the game state.
- `src/app`: React screens and device features.

`src/boundaries.test.ts` checks these boundaries.

## Commands

Needs Node 24 (`nvm use 24`).

- `npm run dev`: run in the browser
- `npm test`: run the tests
- `npm run build`: type-check and build to `dist`
- `npm run android`: build, sync and open Android Studio

The iOS project is in `ios` and needs a Mac with Xcode to build.
Pushes to `main` publish the web version to GitHub Pages.
