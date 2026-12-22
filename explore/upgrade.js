// Earlier cached HTML can still load these two script names on an updated site.
(() => {
  const message = document.getElementById('message');
  if (!message || message.tagName !== 'DIV' ||
      !(document.getElementById('views') || document.documentElement.dataset.edition)) return;
  const retry = document.createElement('a');
  // A cached preview may already be at the writer's URL. Make the
  // request cross a document boundary even when the hash is identical.
  const fresh='?edition=15-plan';
  retry.href='./'+fresh+(location.search===fresh?'&reload=1':'')+location.hash;
  retry.textContent = document.getElementById('views') ? 'Open Blue Hole in 3D' :
    'Explore was updated. Open Blue Hole again.';
  message.replaceChildren(retry);
  message.hidden = false;
  const picker = document.querySelector('.intro');
  if (picker) picker.hidden = true;
})();
