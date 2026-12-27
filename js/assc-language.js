import messages from './assc-messages.js';

const languages = {
  en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français', ja: '日本語',
  ko: '한국어', it: 'Italiano', pl: 'Polski', 'zh-TW': '繁體中文', 'pt-BR': 'Português'
};
const storageKey = 'assc-language';
const nav = document.querySelector('.hero nav');
const toggle = document.createElement('button');
const list = document.createElement('div');
list.className = 'assc-languages';
list.popover = 'auto';
toggle.className = 'assc-language';
toggle.popoverTargetElement = list;
(nav.querySelector('.assc-gallery-nav') || nav).append(toggle);
document.body.append(list);

function flag(code) {
  const img = document.createElement('img');
  img.alt = '';
  img.src = new URL('../assets/assc/flags/' + code + '.svg', import.meta.url);
  return img;
}

for (const [code, name] of Object.entries(languages)) {
  const choice = document.createElement('button');
  choice.lang = code;
  choice.append(flag(code), name);
  choice.addEventListener('click', () => {
    list.hidePopover();
    changeLanguage(code);
    toggle.focus({ preventScroll: true });
    try { localStorage.setItem(storageKey, code); } catch { /* Storage disabled */ }
  });
  list.append(choice);
}

// Keep the original English text, icons and live links when switching languages.
const bindings = [];
const textParts = [];

function bindText(node, translate) {
  if (document.body.contains(node)) {
    const span = document.createElement('span');
    node.replaceWith(span);
    span.append(node);
    textParts.push({ span, translate });
  }
  bindings.push(copy => { node.data = translate(copy); });
}

for (const element of document.querySelectorAll('[data-i18n]')) {
  const key = element.dataset.i18n;
  const link = element.querySelector('a');
  const node = [...element.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.data.trim());
  const original = node.data;
  const suffix = link?.nextSibling;
  const ending = suffix?.data;
  if (link) {
    bindText(node, copy => copy[key]?.split('{link}')[0] ?? original);
    bindText(suffix, copy => copy[key]?.split('{link}')[1] ?? ending);
  } else {
    bindText(node, copy => copy[key]
      ? original.replace(/\S[\s\S]*\S/, () => copy[key])
      : original);
  }
}

function bindAttribute(element, attribute, key) {
  const original = element.getAttribute(attribute);
  bindings.push(copy => element.setAttribute(attribute, copy[key] || original));
}
for (const [data, attr] of [['alt', 'alt'], ['title', 'title'], ['label', 'aria-label']]) {
  document.querySelectorAll('[data-' + data + ']').forEach(el => bindAttribute(el, attr, el.dataset[data]));
}
document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')
  .forEach(el => bindAttribute(el, 'content', 'intro'));
document.querySelectorAll('meta[property="og:image:alt"], meta[name="twitter:image:alt"]')
  .forEach(el => bindAttribute(el, 'content', 'logo'));

function apply(code) {
  const copy = messages[code] || {};
  document.documentElement.lang = code;
  for (const update of bindings) update(copy);
  toggle.replaceChildren(flag(code));
  toggle.setAttribute('aria-label', (copy.language || 'Language') + ' · ' + languages[code]);
  for (const choice of list.children) choice.setAttribute('aria-pressed', choice.lang === code);
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let transition;

function changeLanguage(code) {
  transition?.skipTransition();
  if (code === document.documentElement.lang) return;
  if (reducedMotion.matches || !document.startViewTransition) return apply(code);

  const copy = messages[code] || {};
  const targets = new Set();
  for (const { span, translate } of textParts) {
    if (span.textContent === translate(copy)) continue;
    // Multiline inline fragments need a single box for the two snapshots.
    const parent = span.parentElement;
    targets.add(parent.closest('p') || (parent.matches('.button') ? span : parent));
  }
  document.documentElement.classList.add('assc-translating');
  let index = 0;
  for (const target of targets) target.style.viewTransitionName = 'assc-text-' + index++;
  const current = document.startViewTransition(() => apply(code));
  transition = current;
  current.finished.finally(() => {
    for (const target of targets) target.style.removeProperty('view-transition-name');
    if (transition === current) {
      document.documentElement.classList.remove('assc-translating');
      transition = null;
    }
  });
}

function position() {
  const rect = toggle.getBoundingClientRect();
  list.style.top = window.scrollY + rect.bottom + 6 + 'px';
  list.style.maxHeight = 'calc(100dvh - ' + (rect.bottom + 14) + 'px)';
  list.style.right = Math.max(8, document.documentElement.clientWidth - rect.right) + 'px';
}
list.addEventListener('beforetoggle', event => {
  if (event.newState === 'open') position();
});
window.addEventListener('resize', position);
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting && list.matches(':popover-open')) list.hidePopover();
}).observe(toggle);

function restore() {
  transition?.skipTransition();
  let code;
  try { code = localStorage.getItem(storageKey); } catch { /* Storage disabled */ }
  apply(Object.hasOwn(languages, code) ? code : 'en');
}
restore();
window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
