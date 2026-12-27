// Shared modals
function openDialog(html, closeKey = 'close') {
  const d = document.createElement('dialog');
  d.className = 'app-dialog';
  d.innerHTML = `<div class="dialog-body">${html}</div><div class="dialog-foot"><button class="btn-secondary" data-close>${t(closeKey)}</button></div>`;
  const title = d.querySelector('.sheet-title');
  if (title) d.prepend(title);
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => d.remove());
  d.querySelectorAll('.dialog-body [data-yes], .dialog-body [data-purge]').forEach((btn) => d.querySelector('.dialog-foot').append(btn));
  document.body.append(d);
  d.showModal();
  return d;
}

function askConfirm(title, message, action, onYes) {
  const d = openDialog(`<h3 class="sheet-title">${esc(title)}</h3><p>${esc(message)}</p><button class="btn-danger-outline" data-yes>${esc(action)}</button>`, 'cancel');
  d.querySelector('[data-yes]').addEventListener('click', () => { d.close(); onYes(); });
}
