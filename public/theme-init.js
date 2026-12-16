// Runs before first paint (external file so the CSP can forbid inline scripts).
// Applies the saved color mode, defaulting to dark, and marks that JavaScript runs. Same key the React ThemeProvider uses.
(function () {
  var mode = 'dark';
  try {
    var saved = window.localStorage.getItem('aac-mode');
    if (saved === 'light' || saved === 'dark') mode = saved;
  } catch (e) {
    // Storage blocked (private mode): keep the default.
  }
  document.documentElement.setAttribute('data-color-scheme', mode);
  // Lets CSS hide not-yet-revealed sections only when JavaScript can reveal them (see Reveal.tsx).
  if ('IntersectionObserver' in window) document.documentElement.setAttribute('data-js', '');
})();
