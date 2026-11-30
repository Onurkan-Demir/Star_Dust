const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
if (menu && nav) {
  nav.setAttribute('data-menu-enhanced', '');
  menu.classList.add('is-ready');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
  nav.addEventListener('click', event => {
    if (event.target instanceof HTMLAnchorElement) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
}

const teamFilters = document.querySelector('[data-team-filters]');
if (teamFilters) {
  const cards = Array.from(document.querySelectorAll('.member[data-department]'));
  const buttons = Array.from(teamFilters.querySelectorAll('[data-team-filter]'));
  const status = document.querySelector('[data-team-status]');
  teamFilters.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const department = button.dataset.teamFilter;
      let visible = 0;
      for (const card of cards) {
        card.hidden = department !== 'all' && card.dataset.department !== department;
        if (!card.hidden) visible++;
      }
      for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
      status.textContent = visible + ' üye gösteriliyor.';
    });
  }
}

const upload = document.querySelector('[data-upload]');
if (upload && typeof createImageBitmap === 'function') {
  const file = upload.elements.file;
  const submit = upload.querySelector('button[type=submit]');
  let processed = false;
  file.addEventListener('change', () => {
    processed = false;
    file.setCustomValidity('');
  });
  upload.addEventListener('submit', async event => {
    if (processed || !file.files.length) return;
    event.preventDefault();
    const original = file.files[0];
    submit.disabled = true;
    submit.textContent = 'Görsel hazırlanıyor…';
    try {
      if (original.size > 20 * 1024 * 1024) throw new Error('size');
      const bitmap = await createImageBitmap(original);
      const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const isLogo = upload.elements.usage.value === 'logo';
      const blob = await new Promise(resolve => canvas.toBlob(resolve, isLogo ? 'image/png' : 'image/jpeg', .9));
      if (!blob || blob.size > 4 * 1024 * 1024) throw new Error('size');
      const transfer = new DataTransfer();
      transfer.items.add(new File([blob], isLogo ? 'logo.png' : 'fotograf.jpg', { type: blob.type }));
      file.files = transfer.files;
      processed = true;
    } catch {
      file.setCustomValidity('Görsel işlenemedi. Geçerli bir JPG, PNG veya WebP dosyası seç.');
      file.reportValidity();
    } finally {
      submit.disabled = false;
      submit.textContent = 'Görseli yükle';
    }
    if (processed) upload.requestSubmit(submit);
  });
}