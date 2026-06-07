/**
 * Portfolio — Main interactions
 */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ========== LOADER ========== */
  const loader = $("#loader");
  document.body.classList.add("loading");

  function hideLoader() {
    if (!loader) return;
    loader.classList.add("hidden-loader");
    document.body.classList.remove("loading");
    window.dispatchEvent(new Event("heroReady"));
  }

  setTimeout(hideLoader, 2000);

  /* ========== LENIS SMOOTH SCROLL ========== */
  let lenis;
  const header = $("#header");

  function getSectionScrollOffset(section) {
    const headerHeight = header?.offsetHeight ?? 80;
    const sectionHeight = section.offsetHeight;
    const viewportHeight = window.innerHeight;
    const availableHeight = viewportHeight - headerHeight;

    /* Tall sections: sit just below the fixed header */
    if (sectionHeight >= availableHeight * 0.9) {
      return -headerHeight;
    }

    /* Shorter sections (e.g. About): center in the viewport */
    const centeringOffset = (availableHeight - sectionHeight) / 2;
    return -(headerHeight + centeringOffset);
  }

  function scrollToSection(target) {
    const offset = getSectionScrollOffset(target);
    const onComplete = () => {
      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.update();
    };

    if (lenis) {
      lenis.scrollTo(target, { offset, onComplete });
      return;
    }

    const y = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY + offset,
    );
    window.scrollTo({ top: y, behavior: "smooth" });
    setTimeout(onComplete, 700);
  }

  function initAnchorLinks() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href");
        if (id === "#") return;
        const target = $(id);
        if (!target) return;
        e.preventDefault();
        scrollToSection(target);
        closeNav();
      });
    });
  }

  function initLenis() {
    if (typeof Lenis === "undefined") {
      window.dispatchEvent(new Event("scrollAnimationsReady"));
      initAnchorLinks();
      return;
    }

    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.scrollerProxy(document.documentElement, {
        scrollTop(value) {
          if (arguments.length) {
            lenis.scrollTo(value, { immediate: true });
          }
          return lenis.scroll;
        },
        getBoundingClientRect() {
          return {
            top: 0,
            left: 0,
            width: window.innerWidth,
            height: window.innerHeight,
          };
        },
      });

      lenis.on("scroll", ScrollTrigger.update);
      ScrollTrigger.addEventListener("refresh", () => lenis.resize());
    }

    window.dispatchEvent(new Event("scrollAnimationsReady"));
    initAnchorLinks();
  }

  window.addEventListener("load", initLenis);

  /* ========== HEADER SCROLL ========== */

  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 60);

    /* Active nav link */
    const sections = $$("section[id]");
    let current = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) current = sec.id;
    });
    $$(".nav__link").forEach((link) => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${current}`,
      );
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });

  /* ========== MOBILE NAV ========== */
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");

  function closeNav() {
    navToggle?.classList.remove("active");
    navMenu?.classList.remove("open");
    document.body.style.overflow = "";
  }

  navToggle?.addEventListener("click", () => {
    navToggle.classList.toggle("active");
    navMenu?.classList.toggle("open");
    document.body.style.overflow = navMenu?.classList.contains("open")
      ? "hidden"
      : "";
  });

  /* ========== HERO SLIDESHOW ========== */
  const heroSlides = $$(".hero__slide");
  const heroCards = $$(".hero__card");
  const heroNavItems = $$(".hero__nav-item");
  let heroSlideIndex = 0;
  let heroAutoplayTimer = null;
  const HERO_AUTOPLAY_MS = 6000;

  function setHeroSlide(index) {
    if (!heroSlides.length) return;

    heroSlideIndex = ((index % heroSlides.length) + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, i) => {
      slide.classList.toggle("active", i === heroSlideIndex);
    });

    heroCards.forEach((card) => {
      const isActive = Number(card.dataset.slide) === heroSlideIndex;
      card.classList.toggle("hero__card--active", isActive);
      card.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    heroNavItems.forEach((item) => {
      item.classList.toggle(
        "hero__nav-item--active",
        Number(item.dataset.slide) === heroSlideIndex
      );
    });
  }

  function startHeroAutoplay() {
    if (heroSlides.length <= 1) return;
    clearInterval(heroAutoplayTimer);
    heroAutoplayTimer = setInterval(() => {
      setHeroSlide(heroSlideIndex + 1);
    }, HERO_AUTOPLAY_MS);
  }

  function resetHeroAutoplay() {
    startHeroAutoplay();
  }

  heroCards.forEach((card) => {
    card.addEventListener("click", () => {
      setHeroSlide(Number(card.dataset.slide));
      resetHeroAutoplay();
    });
  });

  heroNavItems.forEach((item) => {
    item.addEventListener("click", () => {
      setHeroSlide(Number(item.dataset.slide));
      resetHeroAutoplay();
    });
  });

  setHeroSlide(0);
  startHeroAutoplay();

  /* ========== COUNT UP STATS ========== */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    }

    requestAnimationFrame(update);
  }

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          $$(
            ".stats__number",
            entry.target.closest(".stats") || document,
          ).forEach(animateCount);
          statsObserver.disconnect();
        }
      });
    },
    { threshold: 0.3 },
  );

  const statsSection = $(".stats");
  if (statsSection) statsObserver.observe(statsSection);

  /* ========== SKILL RINGS ========== */
  const ringCircumference = 2 * Math.PI * 52;

  function setSkillProgress(ring) {
    const progress = parseInt(ring.dataset.progress, 10);
    const circle = ring.querySelector(".skill-ring__progress");
    if (!circle) return;
    circle.style.strokeDashoffset =
      ringCircumference - (progress / 100) * ringCircumference;
  }

  const skillsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          $$(".skill-ring").forEach(setSkillProgress);
          skillsObserver.disconnect();
        }
      });
    },
    { threshold: 0.2 },
  );

  const skillsSection = $("#skills");
  if (skillsSection) skillsObserver.observe(skillsSection);

  /* ========== WORKS FILTER ========== */
  const filters = $$(".works__filter");
  const workCards = $$(".work-card");

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((f) => f.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;

      workCards.forEach((card) => {
        const cat = card.dataset.category;
        const show = filter === "all" || cat === filter;
        card.classList.toggle("filtered-out", !show);
        card.style.display = show ? "" : "none";
      });

      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    });
  });

  /* ========== PHOTOGRAPHY TABS ========== */
  const photoTabs = $$("#photography .photo__tab");
  const photoGrids = $$("#photography .photo__grid");

  photoTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      photoTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.dataset.tab;
      photoGrids.forEach((grid) => {
        const isActive = grid.dataset.gallery === target;
        grid.classList.toggle("hidden", !isActive);
        grid.classList.toggle("active", isActive);
      });
    });
  });

  /* ========== LIGHTBOX ========== */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxClose = $("#lightboxClose");
  const lightboxPrev = $("#lightboxPrev");
  const lightboxNext = $("#lightboxNext");
  let activeLightboxGrid = null;
  let lightboxIndex = 0;

  function getGalleryLinks(grid) {
    if (!grid) return [];
    return $$("[data-lightbox]", grid);
  }

  function setLightboxImage(link) {
    if (!lightboxImg || !link) return;
    const fallback = link.dataset.fallbackHref;
    lightboxImg.onerror = () => {
      if (fallback) {
        lightboxImg.src = fallback;
        lightboxImg.onerror = null;
      }
    };
    lightboxImg.src = link.getAttribute("href") || link.href;
  }

  function openLightbox(grid, index) {
    const links = getGalleryLinks(grid);
    activeLightboxGrid = grid;
    lightboxIndex = index;
    if (!links.length) return;
    setLightboxImage(links[lightboxIndex]);
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox?.classList.remove("active");
    lightbox?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeLightboxGrid = null;
  }

  function navigateLightbox(dir) {
    const links = getGalleryLinks(activeLightboxGrid);
    if (!links.length) return;
    lightboxIndex =
      (lightboxIndex + dir + links.length) % links.length;
    setLightboxImage(links[lightboxIndex]);
  }

  $$(".photo__grid").forEach((grid) => {
    $$("[data-lightbox]", grid).forEach((link, i) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const parentGrid = link.closest(".photo__grid");
        const links = getGalleryLinks(parentGrid);
        const idx = links.indexOf(link);
        openLightbox(parentGrid, idx >= 0 ? idx : i);
      });
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => navigateLightbox(-1));
  lightboxNext?.addEventListener("click", () => navigateLightbox(1));
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox?.classList.contains("active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navigateLightbox(-1);
    if (e.key === "ArrowRight") navigateLightbox(1);
  });

  /* Touch swipe for lightbox */
  let touchStartX = 0;
  lightbox?.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true },
  );

  lightbox?.addEventListener(
    "touchend",
    (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50) navigateLightbox(diff > 0 ? -1 : 1);
    },
    { passive: true },
  );

  /* ========== VIDEO MODAL ========== */
  const videoModal = $("#videoModal");
  const modalVideo = $("#modalVideo");
  const videoModalClose = $("#videoModalClose");
  const videoModalBtn = $("#videoModalBtn");

  function openVideoModal(src) {
    if (!modalVideo || !videoModal) return;
    modalVideo.src = src;
    videoModal.classList.add("active");
    videoModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalVideo.play().catch(() => {});
  }

  function closeVideoModal() {
    videoModal?.classList.remove("active");
    videoModal?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.src = "";
    }
  }

  $$(".film-card").forEach((card) => {
    card.addEventListener("click", () => {
      const src = card.dataset.video;
      if (src) openVideoModal(src);
    });
  });

  videoModalClose?.addEventListener("click", closeVideoModal);
  videoModalBtn?.addEventListener("click", closeVideoModal);

  /* ========== AWARDS INFINITE SLIDER ========== */
  const awardsSlider = $("#awardsSlider");
  if (awardsSlider) {
    const cards = awardsSlider.innerHTML;
    awardsSlider.innerHTML = cards + cards;
  }

  /* ========== TESTIMONIALS AUTO SLIDER ========== */
  const testimonialCards = $$(".testimonial-card");
  const testimonialDots = $("#testimonialDots");
  let testimonialIndex = 0;
  let testimonialTimer;

  testimonialCards.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `Testimonial ${i + 1}`);
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goTestimonial(i));
    testimonialDots?.appendChild(dot);
  });

  const dots = $$(".testimonials__dots button");

  function goTestimonial(index) {
    testimonialCards[testimonialIndex]?.classList.remove("active");
    dots[testimonialIndex]?.classList.remove("active");
    testimonialIndex = index;
    testimonialCards[testimonialIndex]?.classList.add("active");
    dots[testimonialIndex]?.classList.add("active");
  }

  function nextTestimonial() {
    goTestimonial((testimonialIndex + 1) % testimonialCards.length);
  }

  function startTestimonialSlider() {
    testimonialTimer = setInterval(nextTestimonial, 5000);
  }

  if (testimonialCards.length) {
    startTestimonialSlider();
    $("#testimonials")?.addEventListener("mouseenter", () =>
      clearInterval(testimonialTimer),
    );
    $("#testimonials")?.addEventListener("mouseleave", startTestimonialSlider);
  }

  /* ========== CONTACT FORM ========== */
  $("#contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.textContent = "Message Sent!";
    btn.disabled = true;
    btn.style.background = "var(--gold)";
    setTimeout(() => {
      e.target.reset();
      btn.textContent = original;
      btn.disabled = false;
      btn.style.background = "";
    }, 3000);
  });
})();
