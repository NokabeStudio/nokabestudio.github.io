(() => {
  const params = new URLSearchParams(location.search);
  const mode = params.get('background');
  const variants = ['original', 'studio', 'atmosphere', 'blueprint', 'paper', 'signal'];

  function applyBackground(value) {
    if (variants.includes(value)) {
      document.documentElement.dataset.background = value;
    } else {
      delete document.documentElement.dataset.background;
    }
  }

  if (mode === 'preview') {
    const panel = document.querySelector('.background-preview');
    const select = panel.querySelector('select');
    const initial = params.get('variant');
    select.value = initial === 'nokabe' || variants.includes(initial) ? initial : 'nokabe';
    applyBackground(select.value);
    panel.hidden = false;

    select.addEventListener('change', () => {
      applyBackground(select.value);
      const url = new URL(location.href);
      url.searchParams.set('variant', select.value);
      if (location.protocol !== 'file:') history.replaceState(null, '', url);
    });
  } else {
    applyBackground(mode);
  }
})();
