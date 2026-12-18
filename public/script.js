document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('scrollProgress');
  const parallaxImg = document.querySelector('.parallax-img');

  // 1. Scroll: barra de progreso, navbar sólido y efecto parallax en el hero
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollY / docHeight) * 100;
    progressBar.style.width = `${progress}%`;

    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    if (parallaxImg && scrollY < window.innerHeight * 1.2) {
      parallaxImg.style.transform = `translateY(${scrollY * 0.18}px)`;
    }
  });

  // 2. Animación suave al aparecer en pantalla (estilo editorial)
  const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.reveal, .reveal-img').forEach(el => {
    observer.observe(el);
  });

  // Mostrar de inmediato los elementos visibles al cargar (Hero)
  setTimeout(() => {
    document.querySelectorAll('.hero .reveal').forEach(el => {
      el.classList.add('visible');
    });
  }, 120);
});