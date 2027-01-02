import { mount } from "./render.js";
const main = document.querySelector("#immersion"),
  button = main.querySelector("button"),
  [canvas, still] = main.querySelectorAll("canvas");

const pref = matchMedia("(prefers-reduced-motion: reduce)");
let paused = pref.matches;
const art = mount(canvas, still, (failed) => (button.hidden = failed));
function pause(value) {
  paused = value;
  art.pause(value);
  button.classList.toggle("play", value);
  button.setAttribute("aria-label", value ? "Play rotation" : "Pause rotation");
}
pause(paused);
button.onclick = () => pause(!paused);
pref.onchange = () => {
  if (pref.matches) pause(true);
};
window.addEventListener("pagehide", (e) =>
  e.persisted ? art.pause(true) : art.dispose(),
);
window.addEventListener("pageshow", () => pause(paused || pref.matches));
