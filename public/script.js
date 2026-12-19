const panels = Array.from(document.querySelectorAll(".panel[data-theme]"));
const lines = Array.from(document.querySelectorAll(".draw-line:not(.bp-thin)"));
const reveals = Array.from(document.querySelectorAll(".reveal"));
const section3d = document.getElementById("materiales");
const cube = document.getElementById("scroll-cube");
const matTitle = document.getElementById("mat-title");
const matDesc = document.getElementById("mat-desc");
const pills = Array.from(document.querySelectorAll("#mat-pills .pill"));

const MATERIALS = [
  {
    title: "Grano tostado",
    desc: "Tueste medio-alto con cuerpo sedoso, notas de cacao negro y avellana tostada.",
  },
  {
    title: "Acero cepillado",
    desc: "Superficie continua AISI 304 pensada para servicio intenso y limpieza rápida.",
  },
  {
    title: "Cerámica arena",
    desc: "Gres de alta temperatura que mantiene el calor de la extracción y el aroma.",
  },
  {
    title: "Latón envejecido",
    desc: "Detalles mecánicos y remates que desarrollan una pátina única con el uso.",
  },
];

for (const line of lines) {
  const len = Math.ceil(line.getTotalLength());
  line.style.setProperty("--dash", String(len));
  line.style.setProperty("--offset", String(len));
}

const revealObs = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
      }
    }
  },
  { threshold: 0.2 }
);
reveals.forEach((el) => revealObs.observe(el));

let currentTheme = "";
let lastThemeChange = 0;
let activeFace = -1;

function setTheme(theme) {
  if (!theme || theme === currentTheme) return;
  currentTheme = theme;
  lastThemeChange = performance.now();
  document.body.setAttribute("data-theme", theme);
}

function updateMaterialUI(index) {
  if (index === activeFace || !MATERIALS[index]) return;
  activeFace = index;
  matTitle.textContent = MATERIALS[index].title;
  matDesc.textContent = MATERIALS[index].desc;
  pills.forEach((pill, i) => pill.classList.toggle("is-active", i === index));
}

function updateScroll() {
  const vh = window.innerHeight || 1;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const progressGlobal = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  document.documentElement.style.setProperty("--scroll-progress", String(progressGlobal));

  const now = performance.now();
  let bestPanel = null;
  let bestScore = Infinity;

  for (const panel of panels) {
    const rect = panel.getBoundingClientRect();
    const visible = rect.bottom > vh * 0.25 && rect.top < vh * 0.75;
    if (!visible) continue;
    const dist = Math.abs(rect.top + rect.height * 0.35 - vh * 0.35);
    if (rect.top <= vh * 0.35 && rect.bottom >= vh * 0.35) {
      bestPanel = panel;
      break;
    }
    if (dist < bestScore) {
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
    const len = Number(line.style.getPropertyValue("--dash")) || 1400;
    const eased = 1 - Math.pow(1 - progress, 1.35);
    line.style.setProperty("--offset", String(Math.round(len * (1 - eased))));
  }

  if (section3d && cube) {
    const rect = section3d.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - vh);
    const p = Math.min(1, Math.max(0, -rect.top / scrollable));
    const rotateY = p * -270;
    const rotateX = -12 + Math.sin(p * Math.PI * 2) * 8;
    cube.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    const faceIndex = Math.min(3, Math.floor(p * 3.99));
    updateMaterialUI(faceIndex);
  }
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateScroll();
    ticking = false;
  });
}

if (panels.length) {
  setTheme(panels[0].dataset.theme);
  updateMaterialUI(0);
  updateScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}