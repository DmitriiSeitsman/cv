// Set preferences before the first paint, even if storage is blocked.
(() => {
  const root = document.documentElement;
  let theme;
  try {
    theme = localStorage.getItem("theme");
    if (localStorage.getItem("lang") === "en") root.lang = "en";
  } catch {}
  if (!["light", "dark"].includes(theme)) {
    theme = matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  root.dataset.theme = theme;
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute("content", theme === "dark" ? "#0b111e" : "#fcfcfd");
})();
