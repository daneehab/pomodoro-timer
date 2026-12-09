// A pomodoro timer: 25 minutes of focus, then a break.
// The SVG ring is drawn with stroke-dashoffset, which is the length of the
// circle (2 * PI * radius = 653.45) minus the part that has already passed.

const MODES = {
  focus: { label: "Focus session", minutes: 25 },
  short: { label: "Short break", minutes: 5 },
  long: { label: "Long break", minutes: 15 },
};

const CIRCLE_LENGTH = 653.45;

const timeDisplay = document.getElementById("time-left");
const modeLabel = document.getElementById("mode-label");
const roundsDisplay = document.getElementById("rounds");
const ring = document.getElementById("ring-progress");
const startPauseButton = document.getElementById("start-pause");
const resetButton = document.getElementById("reset");
const skipButton = document.getElementById("skip");
const modeButtons = document.querySelectorAll(".mode");

let mode = "focus";
let totalSeconds = MODES.focus.minutes * 60;
let secondsLeft = totalSeconds;
let running = false;
let ticker = null;
let finishedFocusSessions = 0;

/* ---------- Drawing ---------- */

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(rest).padStart(2, "0");
}

function render() {
  const text = formatTime(secondsLeft);
  timeDisplay.textContent = text;
  modeLabel.textContent = MODES[mode].label;

  const progress = secondsLeft / totalSeconds;
  ring.style.strokeDashoffset = String(CIRCLE_LENGTH * (1 - progress));

  const round = (finishedFocusSessions % 4) + 1;
  roundsDisplay.textContent = "Round " + round + " of 4";

  startPauseButton.textContent = running ? "Pause" : "Start";
  document.title = running ? text + " - " + MODES[mode].label : "Pomodoro Timer";
}

/* ---------- Timer ---------- */

function tick() {
  secondsLeft -= 1;
  if (secondsLeft <= 0) {
    finishSession();
    return;
  }
  render();
}

function start() {
  if (running) return;
  running = true;
  ticker = setInterval(tick, 1000);
  render();
}

function pause() {
  running = false;
  clearInterval(ticker);
  ticker = null;
  render();
}

function finishSession() {
  pause();
  chime();

  if (mode === "focus") {
    finishedFocusSessions += 1;
    const nextMode = finishedFocusSessions % 4 === 0 ? "long" : "short";
    switchMode(nextMode);
  } else {
    switchMode("focus");
  }
}

function switchMode(nextMode) {
  mode = nextMode;
  totalSeconds = MODES[nextMode].minutes * 60;
  secondsLeft = totalSeconds;

  modeButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.mode === nextMode);
  });

  render();
}

/* ---------- A short sound when a session ends ---------- */

function chime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.18, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 1.2);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 1.2);
  } catch (error) {
    console.warn("Could not play the chime:", error);
  }
}

/* ---------- Buttons ---------- */

startPauseButton.addEventListener("click", () => {
  if (running) pause();
  else start();
});

resetButton.addEventListener("click", () => {
  pause();
  secondsLeft = totalSeconds;
  render();
});

skipButton.addEventListener("click", () => {
  pause();
  if (mode === "focus") {
    finishedFocusSessions += 1;
    switchMode(finishedFocusSessions % 4 === 0 ? "long" : "short");
  } else {
    switchMode("focus");
  }
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    pause();
    switchMode(button.dataset.mode);
  });
});

/* ---------- Start ---------- */

render();
