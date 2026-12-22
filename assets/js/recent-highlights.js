const gallery = document.querySelector('[data-highlights]');
const track = gallery.querySelector('.highlights-track');
const slides = Array.from(track.children);
const controls = gallery.querySelector('.highlights-controls');
const toggle = gallery.querySelector('[data-highlights-toggle]');
const position = gallery.querySelector('[data-highlights-position]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let active = 0;
let playing = !reducedMotion.matches;
let inView = !('IntersectionObserver' in window);
let viewingPhoto = false;
let timer;

function showSlide(index) {
  const next = (index + slides.length) % slides.length;
  // Don't scroll past every intermediate photo when the carousel wraps.
  track.style.transition = Math.abs(next - active) > 1 ? 'none' : '';
  active = next;
  track.style.transform = 'translateX(' + (-100 * active) + '%)';
  slides.forEach((slide, index) => {
    slide.setAttribute('aria-hidden', String(index !== active));
    slide.querySelector('a').tabIndex = index === active ? 0 : -1;
  });
  position.textContent = (active + 1) + ' / ' + slides.length;
}

function updatePlayback() {
  window.clearInterval(timer);
  toggle.textContent = playing ? 'Pause' : 'Play';
  if (playing && inView && !viewingPhoto && !document.hidden) {
    timer = window.setInterval(() => showSlide(active + 1), 5000);
  }
}

controls.hidden = false;
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  });
  observer.observe(track);
}

// The site's Magnific Popup gallery fires these events on its first link.
if (window.jQuery && window.jQuery.fn.magnificPopup) {
  window.jQuery('.image-popup').first()
    .on('mfpBeforeOpen', () => {
      viewingPhoto = true;
      updatePlayback();
    })
    .on('mfpChange', (event, item) => {
      const slideIndex = slides.findIndex(slide => slide.contains(item.el?.[0]));
      if (slideIndex >= 0) showSlide(slideIndex);
    })
    .on('mfpAfterClose', () => {
      slides[active].querySelector('a').focus({ preventScroll: true });
      viewingPhoto = false;
      updatePlayback();
    });
}
track.addEventListener('focusin', () => {
  if (!viewingPhoto) {
    playing = false;
    updatePlayback();
  }
});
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
