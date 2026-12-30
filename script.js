(() => {
  "use strict";
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  menuToggle?.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  $$("#mobileNav a").forEach(link => link.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }));

  // Scroll progress
  const progress = $("#scrollProgress");
  let ticking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  updateProgress();

  // Scroll reveal with a graceful fallback
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add("is-visible"));

  // Article filtering and search
  const filterButtons = $$(".filter");
  const searchInput = $("#articleSearch");
  const cards = $$(".article-card");
  const noResults = $("#noResults");
  let activeFilter = "all";
  function filterArticles() {
    const query = (searchInput.value || "").trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const searchable = `${card.dataset.search || ""} ${card.textContent}`.toLowerCase();
      const matchesQuery = !query || searchable.includes(query);
      card.hidden = !(matchesCategory && matchesQuery);
      if (!card.hidden) visible++;
    });
    noResults.hidden = visible !== 0;
  }
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    filterArticles();
  }));
  searchInput?.addEventListener("input", filterArticles);

  // Formatting helpers
  const money = value => new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: 0
  }).format(Number.isFinite(value) ? value : 0);
  const numeric = id => {
    const value = Number($(id)?.value);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  };
  const toast = message => {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove("show"), 2800);
  };

  // Compound growth: monthly compounding with end-of-month contributions.
  function calculateGrowth() {
    const principal = numeric("#principal");
    const monthly = numeric("#monthly");
    const annualRate = Math.min(numeric("#rate"), 100);
    const years = Math.min(Math.max(Math.round(numeric("#years")), 1), 60);
    const months = years * 12;
    const monthlyRate = annualRate / 100 / 12;
    let future = principal * Math.pow(1 + monthlyRate, months);
    if (monthlyRate === 0) future += monthly * months;
    else future += monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    const contributions = principal + monthly * months;
    $("#futureValue").textContent = money(future);
    $("#growthNote").textContent = `${money(contributions)} contributed · ${money(future - contributions)} illustrative growth over ${years} year${years === 1 ? "" : "s"}.`;
  }
  $("#calculateGrowth")?.addEventListener("click", calculateGrowth);
  ["#principal","#monthly","#rate","#years"].forEach(id => $(id)?.addEventListener("change", calculateGrowth));
  calculateGrowth();

  // Simplified operating profit estimate
  function calculateProfit() {
    const revenue = numeric("#revenue");
    const cogs = numeric("#cogs");
    const expenses = numeric("#expenses");
    const profit = revenue - cogs - expenses;
    const margin = revenue > 0 ? profit / revenue * 100 : 0;
    $("#profitValue").textContent = money(profit);
    $("#marginNote").textContent = `Operating margin: ${margin.toFixed(1)}% · ${money(cogs + expenses)} total costs.`;
    $("#profitValue").style.color = profit < 0 ? "#a34b43" : "#17263b";
  }
  $("#calculateProfit")?.addEventListener("click", calculateProfit);
  ["#revenue","#cogs","#expenses"].forEach(id => $(id)?.addEventListener("change", calculateProfit));
  calculateProfit();

  // Newsletter front-end validation. Connect this form to a real email service before production.
  $("#newsletterForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const email = $("#email").value.trim();
    const message = $("#formMessage");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message.textContent = "Please enter a valid email address.";
      return;
    }
    message.textContent = "Thanks for your interest. Newsletter registration will be enabled when the email service is connected.";
    $("#newsletterForm").reset();
    toast("Thank you for your interest in the academy.");
  });

  $("#year").textContent = new Date().getFullYear();
})();