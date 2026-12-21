// Recovery only, served at the old script path when a phone reuses previous HTML.
(() => {
  const message = document.getElementById('message');
  if (!message || !document.getElementById('views')) return;
  const retry = document.createElement('a');
  retry.href = './?edition=12-map';
  retry.textContent = 'Open Blue Hole in 3D';
  message.replaceChildren(retry);
  message.hidden = false;
  const picker = document.querySelector('.intro');
  if (picker) picker.hidden = true;
})();
