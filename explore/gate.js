  // Keep the static guide available even when a core script never arrives.
  const gate = document.getElementById('enter');
  gate.disabled = true;
  document.getElementById('load-label').textContent = 'Opening the guide…';
  setTimeout(() => {
    if (!document.body.classList.contains('interactive')) {
      gate.disabled = false;
      document.getElementById('load-label').textContent = 'Open the guide';
    }
  }, 4000);
