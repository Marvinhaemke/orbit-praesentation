'use strict';

const $ = id => document.getElementById(id);
const deck = $('deck');
const slides = Array.from(deck.querySelectorAll('.slide'));
const panel = $('panel');
const body = $('dialog-content');
const pad = n => String(n).padStart(2, '0');
const firstIndex = () => Math.min(slides.length, Math.max(1, Number(location.hash.slice(1)) || 1)) - 1;
let current = 0;
const galleries = slides.filter(slide => slide.querySelector('.shot'));
let publish = () => {}; // Offline bleibt die Präsentation vollständig lokal.

function fit() {
  deck.style.setProperty('--scale', Math.min(innerWidth / 1440, innerHeight / 810));
}

slides.forEach((slide, i) => {
  const title = slide.dataset.title;
  const header = document.createElement('header');
  header.className = 'mast';
  const mark = new Image();
  mark.src = 'assets/orbit.svg';
  mark.alt = '';
  header.append(mark, slide.dataset.chapter);
  slide.prepend(header);
  slide.setAttribute('role','group');
  slide.setAttribute('aria-roledescription','Folie');
  slide.setAttribute('aria-label', (i+1) + ' von ' + slides.length + ' · ' + title);
  const number = document.createElement('span');
  number.className = 'print-count';
  number.textContent = pad(i+1) + ' / ' + slides.length;
  slide.append(number);
  const headers = slide.querySelectorAll('thead th');
  slide.querySelectorAll('tbody td').forEach(cell => {
    cell.dataset.label = headers[cell.cellIndex].textContent;
  });
});

function show(index, sync = true, local = true) {
  const previous = current;
  current = Math.max(0, Math.min(slides.length - 1, Math.trunc(index)));
  slides.forEach((s,i) => s.classList.toggle('active',i === current));
  const active = slides[current];
  active.scrollTop = 0;
  deck.classList.toggle('light',active.matches('.paper'));
  $('prev').disabled = current === 0;
  $('next').disabled = current === slides.length - 1;
  $('counter').innerHTML = pad(current + 1) + ' <span>/</span> ' + pad(slides.length);
  $('counter').setAttribute('aria-label', active.getAttribute('aria-label'));
  $('progress').style.width = ((current+1) / slides.length * 100) + '%';
  if (sync) {
    // Die aktuelle Folie ist verlinkbar, ohne den Verlauf bei jedem Schritt zu verlängern.
    const hash = '#' + (current+1);
    try { history.replaceState(null,'',hash); } catch { location.hash = hash; }
  }
  if (local && current !== previous) publish();
}

function choose(section, index) {
  section.querySelectorAll('[data-choice]').forEach((button, i) => {
    button.setAttribute('aria-pressed', i === index);
  });
  section.querySelectorAll('[data-view]').forEach((img, i) => {
    img.hidden = i !== index;
    if (!img.hidden) section.querySelector('figcaption').textContent = img.dataset.caption;
  });
}
function presentState() {
  const views = galleries.map(section =>
    [...section.querySelectorAll('[data-view]')].findIndex(img => !img.hidden));
  return { slide: current + 1, views, zoom: panel.open && panel.classList.contains('zoom') };
}
function applyPresentation(state) {
  if (state.slide !== current + 1) show(state.slide - 1, true, false);
  galleries.forEach((section, i) => choose(section, state.views[i]));
  if (panel.open && panel.classList.contains('notes')) notes();
  if (panel.open && panel.classList.contains('index')) {
    [...body.children].forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  }
  if (panel.open && !panel.classList.contains('zoom')) return;
  if (state.zoom) showZoom();
  else if (panel.open) panel.close();
}
function openPanel(mode, title, content) {
  panel.className = mode;
  $('dialog-title').textContent = title;
  body.replaceChildren(content);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function notes() {
  const slide = slides[current];
  openPanel('notes', pad(current + 1) + ' · ' + slide.dataset.title,
    slide.querySelector('template').content.cloneNode(true));
}
function overview() {
  const fragment = document.createDocumentFragment();
  const firstConcept = slides.findIndex(slide => slide.classList.contains('variant-a'));
  body.style.setProperty('--rows', firstConcept > 0 ? Math.max(firstConcept, slides.length - firstConcept) : Math.ceil(slides.length/2));
  slides.forEach((slide,i) => {
    const button = document.createElement('button');
    const number = document.createElement('span');
    number.textContent = pad(i + 1);
    button.append(number, slide.dataset.title);
    if (slide.classList.contains('variant-a')) button.classList.add('variant-a-link');
    if (slide.classList.contains('variant-b')) button.classList.add('variant-b-link');
    if (i === current) button.setAttribute('aria-current','page');
    button.onclick = () => { panel.close(); show(i); };
    fragment.append(button);
  });
  openPanel('index','Folienübersicht',fragment);
}
async function toggleScreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    const p = document.createElement('p');
    p.textContent = 'Dieser Browser blockiert den Vollbildmodus. Auf dem Desktop lässt sich das Browserfenster mit F11 vergrößern.';
    openPanel('notes', 'Vollbild', p);
  }
}
if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
document.addEventListener('fullscreenchange', () => {
  const full = Boolean(document.fullscreenElement);
  const label = full ? 'Vollbild verlassen' : 'Vollbild';
  $('fullscreen').setAttribute('aria-label', label);
  $('fullscreen').title = label + ' (F)';
  $('fullscreen').querySelector('use').setAttribute('href', full ? '#i-minimize' : '#i-maximize');
  fit();
});

$('overview').onclick = overview;
$('notes').onclick = notes;
$('fullscreen').onclick = toggleScreen;
$('next').onclick = () => show(current + 1);
$('prev').onclick = () => show(current - 1);
function dismiss() {
  const zoom = panel.classList.contains('zoom');
  panel.close();
  if (zoom) publish();
}
$('close').onclick = dismiss;
panel.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
panel.addEventListener('click', event => {
  if (event.target !== panel) return;
  const box = panel.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dismiss();
});
function showZoom() {
  const img = slides[current].querySelector('.shot img:not([hidden])')?.cloneNode();
  if (!img) return;
  img.onclick = dismiss;
  openPanel('zoom', slides[current].dataset.title, img);
}
for (const section of galleries) {
  section.querySelector('.shot').onclick = () => { showZoom(); publish(); };
  section.querySelectorAll('[data-choice]').forEach((choice, index) => {
    choice.onclick = () => {
      if (choice.getAttribute('aria-pressed') === 'true') return;
      choose(section, index);
      publish();
    };
  });
}
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  const key = event.key.toLowerCase();
  if (panel.open) {
    if ((key === 'n' && panel.classList.contains('notes')) ||
        (['ü','o'].includes(key) && panel.classList.contains('index'))) panel.close();
    else if (panel.classList.contains('notes') && ['arrowright','arrowleft'].includes(key)) {
      show(current + (key === 'arrowright' ? 1 : -1));
      notes();
    }
    return;
  }
  if (key === ' ' && event.target.closest('button:focus-visible')) return;
  if (['arrowright','pagedown',' '].includes(key)) show(current + 1);
  else if (['arrowleft','pageup'].includes(key)) show(current - 1);
  else if (key === 'home') show(0);
  else if (key === 'end') show(slides.length-1);
  else if (!event.repeat && key === 'f') toggleScreen();
  else if (!event.repeat && key === 'n') notes();
  else if (!event.repeat && ['ü','o'].includes(key)) overview();
  else return;
  event.preventDefault();
});

let start = null;
deck.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
deck.addEventListener('touchend', event => {
  if (!start || event.touches.length) return;
  const {clientX,clientY} = event.changedTouches[0];
  const dx = clientX - start.clientX;
  const dy = clientY - start.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)*1.6) show(current + (dx < 0 ? 1 : -1));
  start = null;
}, {passive:true});
deck.addEventListener('touchcancel', () => { start = null; });
window.addEventListener('resize', fit);
window.addEventListener('hashchange', () => { if (panel.open) panel.close(); show(firstIndex(),false); });
fit();
show(firstIndex(),false);
