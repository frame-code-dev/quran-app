(function () {
  try {
    var saved = localStorage.getItem("quran_reading_theme");
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (saved === "dark" || saved === "light" || saved === "mushaf") {
      document.documentElement.dataset.theme = saved;
      if (meta) meta.setAttribute("content", saved === "dark" ? "dark" : "light");
    } else if (meta) {
      meta.setAttribute("content", "light dark");
    }
  } catch (e) {}
})();
