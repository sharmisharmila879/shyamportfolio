/**
 * GSAP Animations — ScrollTrigger, reveals, timeline
 */
(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined")
    return;

  gsap.registerPlugin(ScrollTrigger);

  let scrollAnimationsInitialized = false;

  function initScrollTimeline({ root, fill, itemSelector, activeClass }) {
    const timeline = document.querySelector(root);
    const fillEl = fill ? document.querySelector(fill) : null;
    const items = timeline ? [...timeline.querySelectorAll(itemSelector)] : [];
    if (!timeline || !items.length) return;

    const setActiveUpTo = (index) => {
      items.forEach((item, i) => {
        item.classList.toggle(activeClass, i <= index);
      });
    };

    items.forEach((item, index) => {
      ScrollTrigger.create({
        trigger: item,
        start: "top 72%",
        end: "bottom 28%",
        onEnter: () => setActiveUpTo(index),
        onEnterBack: () => setActiveUpTo(index),
      });
    });

    ScrollTrigger.create({
      trigger: items[0],
      start: "top 72%",
      onLeaveBack: () => setActiveUpTo(-1),
    });

    if (fillEl) {
      ScrollTrigger.create({
        trigger: timeline,
        start: "top 72%",
        end: "bottom 28%",
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          fillEl.style.height = `${self.progress * 100}%`;
        },
      });
    }
  }

  function initScrollAnimations() {
    if (scrollAnimationsInitialized) return;
    scrollAnimationsInitialized = true;

    /* Fade Up — stagger sections */
    gsap.utils.toArray(".fade-up").forEach((el, i) => {
      if (el.closest(".hero")) return;
      gsap.fromTo(
        el,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
          delay: (i % 4) * 0.08,
        },
      );
    });

    /* About reveal */
    gsap.fromTo(
      ".reveal-left",
      { opacity: 0, x: -50 },
      {
        opacity: 1,
        x: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about__grid",
          start: "top 75%",
        },
      },
    );

    gsap.fromTo(
      ".reveal-right",
      { opacity: 0, x: 50 },
      {
        opacity: 1,
        x: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about__grid",
          start: "top 75%",
        },
      },
    );

    /* Stats cards — fade only so cards stay level */
    gsap.from(".stats__card", {
      opacity: 0,
      duration: 0.6,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".stats",
        start: "top 80%",
      },
    });

    /* Work cards image reveal */
    gsap.from(".work-card", {
      opacity: 0,
      y: 50,
      duration: 0.7,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".works__masonry",
        start: "top 80%",
      },
    });

    /* Skills categories */
    gsap.from(".tech-skills-wrap", {
      opacity: 0,
      y: 30,
      duration: 0.8,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".tech-skills-wrap",
        start: "top 85%",
      },
    });

    gsap.from(".skill-ring", {
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".skill-rings",
        start: "top 85%",
      },
    });

    /* Process timeline items */
    gsap.utils.toArray(".timeline__item").forEach((item, i) => {
      gsap.from(item, {
        opacity: 0,
        x: 30,
        duration: 0.6,
        delay: i * 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: item,
          start: "top 85%",
        },
      });
    });

    initScrollTimeline({
      root: "#processTimeline",
      fill: "#timelineFill",
      itemSelector: ".timeline__item",
      activeClass: "timeline__item--active",
    });

    /* Education timeline */
    gsap.from(".edu-timeline__item", {
      opacity: 0,
      x: -30,
      duration: 0.7,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".edu-timeline",
        start: "top 80%",
      },
    });

    initScrollTimeline({
      root: "#eduTimeline",
      fill: "#eduTimelineFill",
      itemSelector: ".edu-timeline__item",
      activeClass: "edu-timeline__item--active",
    });

    /* Section title text reveal */
    gsap.utils.toArray(".section__title").forEach((title) => {
      gsap.from(title, {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: title,
          start: "top 90%",
        },
      });
    });

    /* Contact form */
    gsap.from(".contact__form", {
      opacity: 0,
      x: -40,
      duration: 0.9,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".contact__grid",
        start: "top 80%",
      },
    });

    gsap.from(".contact__card", {
      opacity: 0,
      x: 40,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".contact__info",
        start: "top 80%",
      },
    });

    /* Parallax on photo items (desktop) */
    if (window.innerWidth > 768) {
      gsap.utils.toArray(".parallax-item").forEach((item) => {
        gsap.to(item, {
          y: -30,
          ease: "none",
          scrollTrigger: {
            trigger: item,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      });
    }

    ScrollTrigger.refresh();
  }

  /* Hero entrance after loader */
  window.addEventListener("heroReady", () => {
    const tl = gsap.timeline();
    tl.from(
      ".hero__title.hero__reveal, .hero__subtitle.hero__reveal, .hero__desc.hero__reveal",
      {
        opacity: 0,
        y: 28,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "opacity,transform",
      }
    );

    setTimeout(() => ScrollTrigger.refresh(), 150);
  });

  window.addEventListener("scrollAnimationsReady", initScrollAnimations);

  window.addEventListener("resize", () => {
    ScrollTrigger.refresh();
  });
})();
