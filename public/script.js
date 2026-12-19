const panels = Array.from(document.querySelectorAll(".panel[data-theme]"));
const lines = Array.from(document.querySelectorAll(".draw-line"));

for (const line of lines) {
  const len = Math.ceil(line.getTotalLength());
  line.style.setProperty("--dash", String(len));
  line.style.setProperty("--offset", String(len));
}

let currentTheme = "";
let lastThemeChange = 0;

function setTheme(theme) {
  if (!theme || theme === currentTheme) return;
  currentTheme = theme;
  lastThemeChange = performance.now();
  document.body.setAttribute("data-theme", theme);
}

function updateScrollProgress() {
  const vh = window.innerHeight || 1;
  const now = performance.now();

  let bestPanel = null;
  let bestScore = Infinity;

  for (const panel of panels) {
    const rect = panel.getBoundingClientRect();
    const panelCenter = rect.top + rect.height * 0.45;
    const dist = Math.abs(panelCenter - vh * 0.45);
    if (rect.bottom > 80 && rect.top < vh - 80 && dist < bestScore) {
      bestScore = dist;
      bestPanel = panel;
    }
  }

  if (bestPanel && now - lastThemeChange > 260) {
    setTheme(bestPanel.dataset.theme);
  }

  for (const line of lines) {
    const svg = line.closest("svg") || line;
    const rect = svg.getBoundingClientRect();
    const total = vh + rect.height;
    const progress = Math.min(1, Math.max(0, (vh - rect.top) / total));
    const len = Number(line.style.getPropertyValue("--dash")) || 1200;
    const eased = 1 - Math.pow(1 - progress, 1.4);
    line.style.setProperty("--offset", String(Math.round(len * (1 - eased))));
  }
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateScrollProgress();
    ticking = false;
  });
}

if (panels.length) {
  setTheme(panels[0].dataset.theme);
  updateScrollProgress();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}