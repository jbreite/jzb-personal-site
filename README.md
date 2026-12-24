# Josh Breite's personal site

A career as a Kirk Goldsberry style shot chart. Next.js serves the pages, and [Effect UI](https://ui.effect.website) draws them and makes them interactive.

```bash
npm install
npm run dev
```

## Where things are

- `constants/` is what the site says: the spots on the court and the project write-ups.
- `lib/court/` works out the chart.
- `app/site/` is the pages: `home/`, `project/`, and the `court/`, `sound/` and `ui/` they share.

Anything that changes over time has a state machine beside it, a pure function from a state and an event to the next state:

- `home/card-machine.ts`: what is pointed at, and the card that shows it
- `court/game-machine.ts`: shots, streaks and blocks
- `court/ball-machine.ts`: the ball
- `sound/sound-machine.ts`: whether there is sound
