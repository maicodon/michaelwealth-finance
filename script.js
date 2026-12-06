const nav = document.querySelector("#nav");

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 30);
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const counters = document.querySelectorAll("[data-count]");

const countObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const element = entry.target;
      const target = Number(element.dataset.count);
      const startTime = performance.now();

      function animateCount(currentTime) {
        const progress = Math.min((currentTime - startTime) / 1300, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 4);
        const value = Math.round(target * easedProgress);
        const suffix = target === 96 ? "%" : "+";

        element.textContent = value + suffix;

        if (progress < 1) {
          requestAnimationFrame(animateCount);
        }
      }

      requestAnimationFrame(animateCount);
      observer.unobserve(element);
    });
  },
  { threshold: 0.8 }
);

counters.forEach((counter) => {
  countObserver.observe(counter);
});

document.querySelector("#year").textContent = new Date().getFullYear();
