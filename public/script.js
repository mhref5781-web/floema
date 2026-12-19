if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

const portalSection = document.getElementById("portal");
const portalText = document.getElementById("portal-text");
const portalField = document.getElementById("portal-field");
const portalMobileWord = document.getElementById("portal-mobile-word");
const portalOverlay = document.getElementById("portal-overlay");

const sectionVideo = document.getElementById("extraccion");
const scrubVideo = document.getElementById("scroll-video");
let targetVideoTime = 0;
let videoRafId = null;

function smoothScrubVideo() {
  if (scrubVideo && scrubVideo.readyState >= 2 && Number.isFinite(scrubVideo.duration)) {
    const diff = targetVideoTime - scrubVideo.currentTime;
    if (Math.abs(diff) > 0.015) {
      scrubVideo.currentTime += diff * 0.22;
      videoRafId = requestAnimationFrame(smoothScrubVideo);
      return;
    }
    scrubVideo.currentTime = targetVideoTime;
  }
  videoRafId = null;
}

const panels = Array.from(document.querySelectorAll("[data-theme]"));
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

// CAJÓN INTERACTIVO DE LOTES (4 TARJETAS)
const CRATE_ITEMS = [
  {
    title: "Huila · El Mirador",
    desc: "Cosecha de altura con tueste medio limpio: cacao negro, azúcar de caña y acidez cítrica suave.",
    profile: "Agtron 62 · 11:20 min",
    origin: "Selección Rotor · Colombia",
    disc: "ROTOR · 01",
  },
  {
    title: "Guji · Uraga",
    desc: "Secado natural lento que conserva notas florales de jazmín, bergamota y retrogusto de té.",
    profile: "Agtron 68 · 10:45 min",
    origin: "Micro-lote · Etiopía",
    disc: "ROTOR · 02",
  },
  {
    title: "Blend Hermana · Bardin",
    desc: "Diálogo directo con Cafe Bardin: cuerpo redondo, avellana tostada y equilibrio para leche o solo.",
    profile: "Agtron 56 · 12:10 min",
    origin: "Casa Bardin × Rotor",
    disc: "BARDIN · 03",
  },
  {
    title: "Fase Maillard · Tueste",
    desc: "Entre 150 °C y 196 °C se construyen los compuestos aromáticos; un desarrollo corto evita amargor.",
    profile: "DTR 18% · Flujo aire 65%",
    origin: "Bitácora de tambor",
    disc: "ROTOR · 04",
  },
];

const sectionCrate = document.getElementById("lotes");
const crateStage = document.getElementById("crate-stage");
const crate3d = document.getElementById("crate-3d");
const crateDiscLabel = document.getElementById("crate-disc-label");
const crateCards = Array.from(document.querySelectorAll(".crate-card"));
const crateTabs = Array.from(document.querySelectorAll(".crate-tab"));
const crateTitle = document.getElementById("crate-title");
const crateDesc = document.getElementById("crate-desc");
const crateProfile = document.getElementById("crate-profile");
const crateOrigin = document.getElementById("crate-origin");

let crateIndex = 0;
let cratePulled = false;
let manualLockUntil = 0;
let dragStartX = null;
let pointerTiltX = 0;
let pointerTiltY = 0;

function applyCrateTilt() {
  if (!crate3d) return;
  const baseX = cratePulled ? -10 : -14;
  const baseY = cratePulled ? -6 : -18;
  crate3d.style.transform = `rotateX(${baseX + pointerTiltX * 0.15}deg) rotateY(${baseY + pointerTiltY * 0.25}deg)`;
}

function renderCrate() {
  const item = CRATE_ITEMS[crateIndex];
  if (!item || !crateCards.length) return;

  if (crateTitle) crateTitle.textContent = item.title;
  if (crateDesc) crateDesc.textContent = item.desc;
  if (crateProfile) crateProfile.textContent = item.profile;
  if (crateOrigin) crateOrigin.textContent = item.origin;
  if (crateDiscLabel) crateDiscLabel.textContent = item.disc;

  crateTabs.forEach((tab, i) => tab.classList.toggle("is-active", i === crateIndex));
  if (crate3d) {
    crate3d.classList.toggle("is-pulled", cratePulled);
    applyCrateTilt();
  }

  crateCards.forEach((card, i) => {
    const diff = i - crateIndex;
    let z = -Math.abs(diff) * 34;
    let y = Math.abs(diff) * 10;
    let rotX = diff < 0 ? -30 : diff > 0 ? 18 : -4;
    let x = diff * 10;

    if (i === crateIndex && cratePulled) {
      y = -62;
      z = 48;
      x = -18;
      rotX = 10;
    }

    card.style.zIndex = String(20 - Math.abs(diff));
    card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg)`;
    card.style.filter = i === crateIndex ? "brightness(1)" : "brightness(0.7)";
  });
}

function selectCrate(index, toggleIfSame = false, fromManual = true) {
  const total = CRATE_ITEMS.length;
  const next = ((index % total) + total) % total;
  if (next === crateIndex && toggleIfSame) {
    cratePulled = !cratePulled;
  } else {
    crateIndex = next;
    cratePulled = true;
  }
  if (fromManual) {
    manualLockUntil = performance.now() + 900;
  }
  renderCrate();
}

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

  if (portalSection && portalField) {
    const rect = portalSection.getBoundingClientRect();
    const travel = Math.max(1, rect.height - vh);
    const p = Math.min(1, Math.max(0, -rect.top / travel));
    const isMobile = window.matchMedia("(max-width: 860px)").matches;

    if (isMobile) {
      const bgReveal = Math.min(1, Math.max(0, (p - 0.12) / 0.65));
      const wordScale = 1 + Math.pow(p, 1.5) * 2.4;
      const wordOpacity = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
      const textColor = p > 0.42 ? "#efe6d8" : "#1b1411";

      portalField.style.setProperty("--portal-mobile-bg", String(bgReveal));
      if (portalMobileWord) {
        portalMobileWord.style.setProperty("--portal-mobile-scale", String(wordScale));
        portalMobileWord.style.setProperty("--portal-mobile-opacity", String(wordOpacity));
        portalMobileWord.style.setProperty("--portal-mobile-color", textColor);
      }
      if (portalOverlay) {
        portalOverlay.style.setProperty("--portal-mobile-color", textColor);
        portalOverlay.style.opacity = String(Math.max(0, 1 - p * 3.5));
      }
    } else if (portalText) {
      const eased = Math.pow(p, 2.2);
      const scale = 1 + eased * 24;
      const roll = -3 * Math.sin(p * Math.PI);
      portalText.setAttribute("transform", `rotate(${roll}) scale(${scale})`);
      portalField.style.clipPath = p >= 0.88 ? "none" : "url(#rotor-clip)";
      if (portalOverlay) {
        portalOverlay.style.opacity = String(Math.max(0, 1 - p * 4.5));
      }
    }
  }

  if (sectionVideo && scrubVideo) {
    const rect = sectionVideo.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - vh);
    const p = Math.min(1, Math.max(0, -rect.top / scrollable));

    if (Number.isFinite(scrubVideo.duration) && scrubVideo.duration > 0) {
      targetVideoTime = p * Math.max(0, scrubVideo.duration - 0.04);
      if (!videoRafId) {
        videoRafId = requestAnimationFrame(smoothScrubVideo);
      }
    }
  }

  const now = performance.now();
  let bestPanel = null;
  let bestScore = Infinity;

  for (const panel of panels) {
    const rect = panel.getBoundingClientRect();
    if (rect.top <= vh * 0.35 && rect.bottom >= vh * 0.35) {
      bestPanel = panel;
      break;
    }
    const dist = Math.abs(rect.top + rect.height * 0.35 - vh * 0.35);
    if (dist < bestScore) {
      bestScore = dist;
      bestPanel = panel;
    }
  }

  if (bestPanel && now - lastThemeChange > 220) {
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

  if (sectionCrate && crateCards.length && now > manualLockUntil) {
    const rect = sectionCrate.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - vh);
    const inRange = rect.top < vh * 0.65 && rect.bottom > vh * 0.35;

    if (inRange) {
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));
      const nextIndex = Math.min(CRATE_ITEMS.length - 1, Math.floor(p * CRATE_ITEMS.length));
      const nextPulled = p > 0.06;

      if (nextIndex !== crateIndex || nextPulled !== cratePulled) {
        crateIndex = nextIndex;
        cratePulled = nextPulled;
        renderCrate();
      }
    }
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

function resetToTop() {
  if (window.location.hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  updateScroll();
}

crateTabs.forEach((tab) => {
  tab.addEventListener("click", () => selectCrate(Number(tab.dataset.crateIndex), true, true));
});

crateCards.forEach((card) => {
  card.addEventListener("click", () => selectCrate(Number(card.dataset.index), true, true));
});

if (crateStage) {
  crateStage.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = crateStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      pointerTiltY = nx * 36;
      pointerTiltX = -ny * 24;
      applyCrateTilt();
    },
    { passive: true }
  );

  crateStage.addEventListener("pointerleave", () => {
    pointerTiltX = 0;
    pointerTiltY = 0;
    applyCrateTilt();
  });

  crateStage.addEventListener(
    "pointerdown",
    (e) => {
      dragStartX = e.clientX;
    },
    { passive: true }
  );

  crateStage.addEventListener("pointerup", (e) => {
    if (dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    dragStartX = null;
    if (Math.abs(dx) > 36) {
      selectCrate(crateIndex + (dx < 0 ? 1 : -1), false, true);
    }
  });
}

if (panels.length) {
  setTheme(panels[0].dataset.theme);
  updateMaterialUI(0);
  renderCrate();
  resetToTop();
  window.addEventListener("pageshow", resetToTop);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}