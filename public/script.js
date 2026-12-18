const panels = document.querySelectorAll(".panel[data-bg]");

function applyTheme(panel) {
  const bg = panel.dataset.bg;
  const fg = panel.dataset.fg;
  if (bg) document.documentElement.style.setProperty("--bg", bg);
  if (fg) document.documentElement.style.setProperty("--fg", fg);
}

if (panels.length) {
  applyTheme(panels[0]);

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible[0]) {
        applyTheme(visible[0].target);
      }
    },
    {
      threshold: [0.2, 0.45, 0.7],
      rootMargin: "-15% 0px -15% 0px",
    }
  );

  panels.forEach((panel) => observer.observe(panel));
}