const gallery = document.querySelector('[data-highlights]');
const track = gallery.querySelector('.highlights-track');
const slides = Array.from(track.children);
const controls = gallery.querySelector('.highlights-controls');
const toggle = gallery.querySelector('[data-highlights-toggle]');
const position = gallery.querySelector('[data-highlights-position]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let active = 0;
let playing = !reducedMotion.matches;
let timer;

function showSlide(index) {
  active = (index + slides.length) % slides.length;
  track.style.transform = 'translateX(' + (-100 * active) + '%)';
  slides.forEach((slide, index) => {
    slide.setAttribute('aria-hidden', String(index !== active));
  });
  position.textContent = (active + 1) + ' / ' + slides.length;
}

function updatePlayback() {
  window.clearInterval(timer);
  toggle.textContent = playing ? 'Pause' : 'Play';
  if (playing && !document.hidden) {
    timer = window.setInterval(() => showSlide(active + 1), 5000);
  }
}

controls.hidden = false;
gallery.querySelector('[data-highlights-previous]').addEventListener('click', () => {
  showSlide(active - 1);
  updatePlayback();
});
gallery.querySelector('[data-highlights-next]').addEventListener('click', () => {
  showSlide(active + 1);
  updatePlayback();
});
toggle.addEventListener('click', () => {
  playing = !playing;
  updatePlayback();
});
reducedMotion.addEventListener('change', event => {
  if (event.matches) playing = false;
  updatePlayback();
});
document.addEventListener('visibilitychange', updatePlayback);
showSlide(0);
updatePlayback();
