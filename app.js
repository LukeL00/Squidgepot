// Only in the installable version: offline storage and the Install button.
{
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  const b = document.getElementById('b-install'); let ask;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; b.hidden = false; });
  b.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; b.hidden = true; };
  addEventListener('appinstalled', () => { b.hidden = true; });
  navigator.storage?.persist?.().catch(() => { });
}
