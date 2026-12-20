const menuButton = document.querySelector('.menu-btn');
const links = document.querySelector('.links');

function setMenu(open) {
  links.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(!links.classList.contains('open')));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const hero = document.querySelector('.hero');
const layers = document.querySelectorAll('[data-speed]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let queued = false;

function parallax() {
  queued = false;
  const offset = reducedMotion.matches ? 0 : Math.min(window.scrollY, hero.offsetHeight);
  layers.forEach((layer) => {
    layer.style.transform = `translate3d(0, ${offset * layer.dataset.speed}px, 0)`;
  });
}

function queueParallax() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(parallax);
}

if (hero) {
  window.addEventListener('scroll', queueParallax, { passive: true });
  reducedMotion.addEventListener('change', queueParallax);
  parallax();
}
