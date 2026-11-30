// Loaded in the <head> so it runs before the page is drawn.
// It applies a saved light theme, and switches the entrance animations on
// unless the visitor has asked their system for reduced motion.
(function () {
  var root = document.documentElement;

  try {
    if (localStorage.getItem("theme") === "light") root.dataset.theme = "light";
  } catch (error) {
    // Storage can be blocked; the page then simply stays dark.
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  root.classList.add("motion");

  // The "motion" class hides a few things until main.js animates them in.
  // If main.js never arrives, take the class away so nothing stays hidden.
  window.motionFailsafe = setTimeout(function () {
    root.classList.remove("motion");
  }, 2500);
})();
