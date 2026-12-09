# Pomodoro Timer

A focus timer built with plain JavaScript and an SVG progress ring. Work for 25
minutes, take a short break, and get a long break after four rounds.

**Live demo:** https://daneehab.github.io/pomodoro-timer/

## What it does

- Start, pause, reset and skip a session.
- Switch between a 25 minute focus session, a 5 minute short break and a 15 minute long break.
- Draw the time left as a ring that empties as the session runs.
- Move to a break automatically when a focus session ends, and count four rounds
  before offering a long break.
- Play a short tone when a session ends and show the time left in the tab title.
- Respect the `prefers-reduced-motion` setting.

## Built with

- HTML, CSS and JavaScript (no framework, no build step)
- SVG for the progress ring and the Web Audio API for the end of session sound

## How to run it

Open `index.html` in a browser. There is nothing to install.

## How it works

- The timer counts in whole seconds. `setInterval` calls `tick()` once a second,
  which decreases `secondsLeft` and redraws the screen. Pausing clears the interval.
- The ring is one SVG circle. Its outline is set with `stroke-dasharray` equal to the
  circle length (about 653), and `stroke-dashoffset` is set to the part of the circle
  that should be hidden. As the session runs, that offset grows, so the ring shrinks.
- When the count reaches zero, `finishSession()` stops the timer, plays the tone and
  switches to the right next mode.
- The sound is generated with an oscillator instead of an audio file, so there is
  nothing extra to download.

## What I would add next

- Keep the timer running correctly when the tab is in the background (count from a
  timestamp instead of counting interval calls).
- Save the number of finished sessions for the day.
- Add a custom length for each mode.
