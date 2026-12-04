/* Navegación suave, secciones activas y revelado progresivo */
const contentPanel = document.querySelector(".content-panel");
const navLinks = [...document.querySelectorAll(".resource-link")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Navegación con desplazamiento suave y señal visual de llegada */
navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;

    event.preventDefault();
    navLinks.forEach((item) => {
      item.classList.toggle("is-active", item === link);
      if (item === link) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });

    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });

    target.classList.remove("section-arrive");
    requestAnimationFrame(() => target.classList.add("section-arrive"));
  });
});

/* Revela secciones y recursos a medida que entran en pantalla */
const revealItems = [
  ...document.querySelectorAll(
    ".resource-section, .wallpaper-card, .brandbook-panel, .template-card, .logo-file"
  )
];

revealItems.forEach((item) => item.classList.add("reveal-on-scroll"));

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, {
    root: contentPanel,
    threshold: 0.12,
    rootMargin: "0px 0px -5% 0px"
  });

  revealItems.forEach((item) => revealObserver.observe(item));
}

/* Mantiene sincronizado el acceso activo durante el scroll manual */
if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("is-active", active);

        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, {
    root: contentPanel,
    threshold: 0.25
  });

  sections.forEach((section) => sectionObserver.observe(section));
}
