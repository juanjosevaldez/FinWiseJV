// Apply the saved or system theme before first paint (avoids a light/dark flash).
(function () {
  try {
    var t = localStorage.getItem('finwise-theme');
    var dark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
