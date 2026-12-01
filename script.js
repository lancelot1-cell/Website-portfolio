(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var progress = document.getElementById("progress");

  function updateProgress() {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = percent + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  var navLinks = document.querySelectorAll(".topbar nav a");
  var sections = document.querySelectorAll("main section[id]");

  var navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach(function (section) { navObserver.observe(section); });

  var topbar = document.querySelector(".topbar");
  var toTop = document.getElementById("toTop");

  function goTo(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var y = 0;
    if (id !== "home") {
      y = target.getBoundingClientRect().top + window.scrollY - topbar.offsetHeight;
    }
    window.scrollTo({ top: Math.max(y, 0), behavior: reduceMotion ? "auto" : "smooth" });
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    if (!id || !document.getElementById(id)) return;
    event.preventDefault();
    goTo(id);
    try { history.replaceState(null, "", "#" + id); } catch (e) {  }
  });

  function updateToTop() {
    toTop.classList.toggle("visible", window.scrollY > 500);
  }
  window.addEventListener("scroll", updateToTop, { passive: true });
  updateToTop();

  window.addEventListener("scroll", function () {
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) {
      navLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#contact");
      });
    }
  }, { passive: true });

  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");

  function openLightbox(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt;
    lightbox.hidden = false;
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.src = "";
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      var thumb = link.querySelector("img");
      openLightbox(link.getAttribute("href"), thumb ? thumb.alt : "");
    });
  });
  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  var chips = document.querySelectorAll(".chip");
  var works = document.querySelectorAll(".work");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var wanted = chip.dataset.filter;
      chips.forEach(function (c) { c.classList.toggle("active", c === chip); });
      works.forEach(function (work) {
        var show = wanted === "all" || work.dataset.cat === wanted;
        work.hidden = !show;
        if (show) {
          work.classList.remove("pop");
          void work.offsetWidth;
          work.classList.add("pop");
        }
      });
    });
  });

  var revealTargets = document.querySelectorAll(".work, .activity, .about-item, .band-col, .contact-text, .contact-list li");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealTargets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 3) * 80 + "ms";
      revealObserver.observe(el);
    });
  }

  var counters = document.querySelectorAll("[data-count]");

  function countUp(el) {
    var target = Number(el.dataset.count);
    var suffix = el.dataset.suffix || "";
    var start = null;
    var duration = 1200;

    function step(time) {
      if (start === null) start = time;
      var progressValue = Math.min((time - start) / duration, 1);
      el.textContent = Math.round(progressValue * target) + suffix;
      if (progressValue < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (!reduceMotion) {
    counters.forEach(function (el) { el.textContent = "0" + (el.dataset.suffix || ""); countUp(el); });
  }

  var hero = document.querySelector(".hero");
  var canHover = window.matchMedia("(hover: hover) and (min-width: 721px)").matches;

  if (hero && canHover && !reduceMotion) {
    hero.addEventListener("mousemove", function (event) {
      var box = hero.getBoundingClientRect();

      var x = (event.clientX - box.left) / box.width - 0.5;
      var y = (event.clientY - box.top) / box.height - 0.5;
      hero.style.setProperty("--px", (x * 24).toFixed(1));
      hero.style.setProperty("--py", (y * 16).toFixed(1));
    });
    hero.addEventListener("mouseleave", function () {
      hero.style.setProperty("--px", 0);
      hero.style.setProperty("--py", 0);
    });
  }

  var themeBtn = document.getElementById("themeToggle");
  var root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeBtn.setAttribute("aria-pressed", theme === "light");
    themeBtn.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
  }

  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark");

  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) {  }
  });
})();
