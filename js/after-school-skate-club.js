const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const photos = [...document.querySelectorAll('.photos a')];
const viewer = document.querySelector('dialog');
const image = viewer.querySelector('img');
const caption = viewer.querySelector('span');
const frame = viewer.querySelector('.photo-frame');
const movingElements = [frame, caption, ...viewer.querySelectorAll('button')];
const angles = [-1.2, 1.6, -0.8, 2, -1.7, 0.9, -2, 1.3, -0.5];
let current = 0;
let fade;

function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  image.src = photos[current].href;
  image.alt = photos[current].querySelector('img').alt;
  caption.textContent = image.alt;
  frame.style.setProperty('--close-top', `${Math.random() * 14 - 8}px`);
  frame.style.setProperty('--close-right', `${Math.random() * 14 - 8}px`);
  fade?.cancel();
  if (!reducedMotion.matches) {
    fade = image.animate({ opacity: [0, 1] }, { duration: 450, easing: 'ease-out' });
    fade.pause();
    const pendingFade = fade;
    image.decode().then(() => {
      if (pendingFade === fade) pendingFade.play();
    }).catch(() => pendingFade.cancel());
  }
  movingElements.forEach(element => {
    const distance = element === frame ? 4 : 2;
    const angle = element === frame ? angles[current] : Math.random() * 8 - 4;
    element.style.rotate = `${angle}deg`;
    element.style.setProperty('--drift-x', `${(Math.random() * 2 - 1) * distance}px`);
    element.style.setProperty('--drift-y', `${(Math.random() * 2 - 1) * distance}px`);
    element.style.animationDuration = `${4 + Math.random() * 3}s`;
  });
}

photos.forEach((photo, index) => {
  photo.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showPhoto(index);
    viewer.showModal();
  });
});

viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.querySelector('.previous').addEventListener('click', () => showPhoto(current - 1));
viewer.querySelector('.next').addEventListener('click', () => showPhoto(current + 1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
  if (event.key === 'ArrowRight') showPhoto(current + 1);
});
viewer.addEventListener('click', event => {
  if (event.target === viewer || event.target.classList.contains('photo-area')) viewer.close();
});
