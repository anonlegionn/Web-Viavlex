(() => {
  const menu = document.getElementById('menu');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  document.addEventListener('pointerdown', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  // Keep the file copy navigable while serving clean URLs on the hosted site.
  if (/^https?:$/.test(location.protocol)) {
    for (const link of document.querySelectorAll('a[href]')) {
      const url = new URL(link.href);
      if (url.origin === location.origin && url.pathname.endsWith('/index.html')) {
        url.pathname = url.pathname.slice(0, -10);
        link.href = url.href;
      }
    }
  }
  const scene = document.getElementById('scene');
  if (scene) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, x = 0, y = 0, visible = true;
    function draw() {
      frame = 0;
      if (reduced.matches || !visible) return;
      scene.style.setProperty('--mx', x.toFixed(3)); scene.style.setProperty('--my', y.toFixed(3));
      scene.style.setProperty('--scroll', Math.min(1, Math.max(0, window.scrollY / scene.offsetHeight)).toFixed(3));
    }
    function schedule() { if (!frame && visible && !reduced.matches) frame = requestAnimationFrame(draw); }
    scene.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = scene.getBoundingClientRect();
      x = 2 * (event.clientX - rect.left) / rect.width - 1; y = 2 * (event.clientY - rect.top) / rect.height - 1; schedule();
    });
    scene.addEventListener('pointerleave', () => { x = 0; y = 0; schedule(); });
    window.addEventListener('scroll', schedule, {passive:true});
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(scene);
  }
  for (const gallery of document.querySelectorAll('[data-gallery]')) {
    const controls = gallery.querySelector('.galcontrols');
    if (!controls) continue;
    const slides = [...gallery.querySelectorAll('[data-slide]')];
    const select = controls.querySelector('select'), prev = controls.querySelector('[data-prev]'), next = controls.querySelector('[data-next]');
    function display(i) {
      slides.forEach((s, j) => { s.hidden = i !== j; }); select.selectedIndex = i;
      prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    }
    controls.hidden = false; display(0);
    prev.addEventListener('click', () => display(select.selectedIndex - 1));
    next.addEventListener('click', () => display(select.selectedIndex + 1));
    select.addEventListener('change', () => display(select.selectedIndex));
  }
  for (const trigger of document.querySelectorAll('[data-example]')) {
    const dialog = document.getElementById('vista-' + trigger.dataset.example);
    if (!dialog || typeof dialog.showModal !== 'function') continue;
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector('[data-close]').focus({preventScroll:true});
    });
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
    dialog.addEventListener('close', () => trigger.focus({preventScroll:true}));
  }
  const railButton = document.querySelector('[data-rail-button]');
  if (railButton) {
    railButton.hidden = false;
    railButton.addEventListener('click', () => {
      const paused = railButton.closest('.clientrail').classList.toggle('paused');
      railButton.textContent = paused ? 'Reanudar' : 'Pausar';
      railButton.setAttribute('aria-label', railButton.textContent + ' el movimiento de los logotipos');
    });
  }
  const form = document.getElementById('brief');
  if (!form) return;
  const type = form.elements.servicio, preferred = new URLSearchParams(location.search).get('servicio');
  if ([...type.options].some(o => o.value === preferred)) type.value = preferred;
})();
