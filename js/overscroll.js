// Limit outward swipes on browsers without native overscroll control.
if (!CSS.supports('overscroll-behavior-y', 'none')) {
  let previous;
  document.addEventListener('touchstart', event => {
    previous = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });

  document.addEventListener('touchmove', event => {
    if (!previous || event.touches.length !== 1 || document.querySelector('dialog[open], html.menu-open') || window.visualViewport?.scale > 1) return;
    const touch = event.touches[0];
    const dy = touch.clientY - previous.clientY;
    const dx = touch.clientX - previous.clientX;
    previous = touch;
    if (!event.cancelable || Math.abs(dy) <= Math.abs(dx)) return;

    const page = document.scrollingElement;
    const bottom = page.scrollHeight - page.clientHeight;
    if ((dy > 0 && page.scrollTop <= 0) || (dy < 0 && page.scrollTop >= bottom - 1)) {
      event.preventDefault();
    }
  }, { passive: false });
}
