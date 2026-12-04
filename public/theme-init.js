/* Applies the saved theme before first paint to avoid a flash of the wrong theme. */
(function () {
  try {
    var stored = localStorage.getItem('ntxa.theme');
    var theme = stored === 'light' || stored === 'dark' ? stored : 'dark';
    document.documentElement.classList.toggle('light', theme === 'light');
    document.documentElement.classList.toggle('dark', theme !== 'light');
  } catch (e) {}
})();
