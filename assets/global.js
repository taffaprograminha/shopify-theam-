/* Boutique theme JS */
(function(){
  'use strict';

  // Mobile menu
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  const menuClose = document.querySelector('[data-menu-close]');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      mobileMenu.classList.add('is-open');
      mobileMenu.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  }
  if (menuClose && mobileMenu) {
    menuClose.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  }

  // Announcement bar rotation
  document.querySelectorAll('.announcement-bar[data-auto-rotate="true"]').forEach(bar => {
    const items = bar.querySelectorAll('.announcement-bar__item');
    if (items.length < 2) return;
    const speed = (parseInt(bar.dataset.speed, 10) || 4) * 1000;
    let i = 0;
    items[0].classList.add('is-active');
    setInterval(() => {
      items[i].classList.remove('is-active');
      i = (i + 1) % items.length;
      items[i].classList.add('is-active');
    }, speed);
  });

  // Product media thumbnails
  document.querySelectorAll('[data-media-gallery]').forEach(gallery => {
    const items = gallery.querySelectorAll('.product-media__item');
    document.querySelectorAll('[data-media-thumb]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mediaThumb;
        items.forEach(it => it.classList.toggle('is-active', it.dataset.mediaId === id));
      });
    });
  });

  // Variant option -> select sync
  const variantSelect = document.querySelector('[data-variant-select]');
  if (variantSelect) {
    const form = variantSelect.closest('form');
    form.querySelectorAll('input[type="radio"][data-option-index]').forEach(input => {
      input.addEventListener('change', () => {
        const chosen = [];
        form.querySelectorAll('input[type="radio"]:checked').forEach(r => chosen.push(r.value));
        const options = Array.from(variantSelect.options);
        const match = options.find(o => {
          const parts = o.textContent.split(' - ')[0].split(' / ');
          return chosen.every(v => parts.includes(v));
        });
        if (match) {
          variantSelect.value = match.value;
          form.querySelector('input[name="id"]').value = match.value;
        }
      });
    });
  }

  // AJAX quick add
  document.querySelectorAll('.product-card__quick-add').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = form.querySelector('button');
      btn.disabled = true;
      const orig = btn.textContent;
      btn.textContent = 'Adding...';
      try {
        const res = await fetch('/cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
          body: new URLSearchParams(new FormData(form))
        });
        if (!res.ok) throw new Error();
        const cart = await fetch('/cart.js').then(r => r.json());
        const counter = document.querySelector('[data-cart-count]');
        if (counter) counter.textContent = cart.item_count;
        btn.textContent = 'Added';
        setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 1200);
      } catch(err) {
        btn.textContent = 'Error';
        setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 1200);
      }
    });
  });
})();
