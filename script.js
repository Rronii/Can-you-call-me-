const slides = [...document.querySelectorAll('.slide')];
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const count = document.getElementById('count');
const bar = document.getElementById('bar');
let current = 0;

// Last slide: keep adding "please" until she gives in
const pleases = document.getElementById('pleases');
const question = document.getElementById('question');
const begSlide = document.getElementById('beg');
const MAX_PLEASES = 170;
let begging = null;
let won = false;

function addPlease() {
  const span = document.createElement('span');
  span.textContent = won ? 'thank you' : ['please', 'please', 'PLEASE', 'pleaseee', 'pretty please', 'pls'][Math.floor(Math.random() * 6)];
  span.style.left = Math.random() * 100 + '%';
  span.style.top = Math.random() * 100 + '%';
  span.style.fontSize = 18 + Math.random() * 60 + 'px';
  span.style.color = Math.random() < 0.5 ? 'var(--paper)' : 'var(--ink)';
  span.style.setProperty('--r', Math.random() * 50 - 25 + 'deg');
  pleases.append(span);
  if (pleases.children.length > MAX_PLEASES) pleases.firstChild.remove();
}

function beg(on) {
  clearInterval(begging);
  begging = null;
  if (!on) { pleases.replaceChildren(); return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pleases.replaceChildren();
    for (let n = 0; n < 60; n++) addPlease();
  } else begging = setInterval(addPlease, 70);
}

const sadReplies = ['Pretty please?', 'I said please.', 'I said please many times.', 'The flowers were going to be really nice.', 'Okay. But please?'];
let noCount = 0;
document.getElementById('no').addEventListener('click', () => {
  question.textContent = sadReplies[noCount++ % sadReplies.length];
  for (let n = 0; n < 25; n++) addPlease();
});
document.getElementById('yes').addEventListener('click', () => {
  won = true;
  begSlide.classList.add('won');
  question.textContent = 'I KNEW IT. Best day of my life.';
  document.querySelector('.answers').hidden = true;
  pleases.replaceChildren();
  beg(true);
});

function show(i) {
  current = Math.max(0, Math.min(slides.length - 1, i));
  slides.forEach((slide, n) => {
    slide.classList.toggle('active', n === current);
    slide.classList.toggle('before', n < current);
    slide.inert = n !== current;
  });
  count.textContent = `${current + 1} / ${slides.length}`;
  bar.style.width = `${((current + 1) / slides.length) * 100}%`;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  beg(slides[current].id === 'beg');
  history.replaceState(null, '', `#${current + 1}`);
}

// Open the slide in the address, e.g. index.html#3
const fromHash = () => show((parseInt(location.hash.slice(1), 10) || 1) - 1);
window.addEventListener('hashchange', fromHash);
fromHash();

// Buttons
prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));

// Keyboard: arrows, space, Page Up/Down, Home, End, and F for full screen
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === ' ' && e.target.closest('button, a')) return;
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) show(current + 1);
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) show(current - 1);
  else if (e.key === 'Home') show(0);
  else if (e.key === 'End') show(slides.length - 1);
  else if (e.key.toLowerCase() === 'f') {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  } else return;
  e.preventDefault();
});

// Swipe on touch screens
let startX = 0, startY = 0;
document.addEventListener('touchstart', (e) => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
}, { passive: true });
document.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  const dy = e.changedTouches[0].clientY - startY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
});

// Until an image exists, show which file belongs in that spot
document.querySelectorAll('.photo img').forEach((img) => {
  const missing = () => {
    img.parentElement.dataset.file = img.getAttribute('src');
    img.parentElement.classList.add('missing');
  };
  if (img.complete && img.naturalWidth === 0) missing();
  else img.addEventListener('error', missing);
});

// Browsers only allow sound after a click, tap or key press, so the first one starts the music
const sound = document.getElementById('sound');
const label = () => { sound.textContent = Music.playing ? 'Stop music' : 'Play music'; };
const firstTouch = (e) => {
  ['click', 'keydown'].forEach((type) => document.removeEventListener(type, firstTouch));
  if (e.target.closest?.('#sound')) return; // the button handles itself
  Music.start();
  label();
};
['click', 'keydown'].forEach((type) => document.addEventListener(type, firstTouch));
sound.addEventListener('click', () => {
  if (Music.playing) Music.stop(); else Music.start();
  label();
});
