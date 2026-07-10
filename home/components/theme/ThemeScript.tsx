export function ThemeScript() {
  // Applies theme class before hydration to avoid a flash.
  const code = `
(function () {
  try {
    var isLanding = window.location.pathname === "/";
    var key = "clientlane_theme";
    var stored = localStorage.getItem(key);
    var theme = isLanding ? "dark" : (stored || "system");
    var root = document.documentElement;

    function apply(mode) {
      root.classList.remove("light", "dark");
      if (mode === "light" || mode === "dark") {
        root.classList.add(mode);
        return;
      }
      var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.add(prefersDark ? "dark" : "light");
    }

    apply(theme);
  } catch (e) {}
})();`;

  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
