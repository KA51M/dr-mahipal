/**
 * Dr. Mahipal Padhiyar — Orthopedic Surgeon Hero Interactions
 * Handles mobile menu drawer, 3D glass card tilt, subtle parallax, and appointment modal.
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------------------
  // 1. Mobile Navigation Drawer
  // ---------------------------------------------------------------------------
  const menuToggle = document.getElementById("mobileMenuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileDrawer.classList.toggle("is-open", isOpen);
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    // Close drawer when clicking any link or CTA inside
    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setMenuOpen(false));
    });

    // Close drawer on outside click or Escape
    document.addEventListener("click", (e) => {
      if (
        mobileDrawer.classList.contains("is-open") &&
        !mobileDrawer.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Liquid-Glass Nav Pill Indicator & Active Nav State
  // ---------------------------------------------------------------------------
  const desktopNav = document.getElementById("desktopNav");
  const navPillIndicator = document.getElementById("navPillIndicator");
  const desktopNavLinks = document.querySelectorAll("#desktopNav .nav-link");
  const allNavLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");

  const positionNavIndicator = (targetLink) => {
    if (!desktopNav || !navPillIndicator || !targetLink) return;
    if (window.getComputedStyle(desktopNav).display === "none") return;

    const navList = desktopNav.querySelector(".nav-list");
    const offsetX = (navList ? navList.offsetLeft : 0) + targetLink.offsetLeft;

    navPillIndicator.style.width = `${targetLink.offsetWidth}px`;
    navPillIndicator.style.transform = `translateX(${offsetX}px)`;
    navPillIndicator.classList.add("is-ready");
  };

  const getActiveDesktopLink = () =>
    document.querySelector("#desktopNav .nav-link.is-active") || desktopNavLinks[0];

  if (desktopNav && navPillIndicator && desktopNavLinks.length) {
    // Initialize position immediately and re-align after web fonts/layout settle
    requestAnimationFrame(() => positionNavIndicator(getActiveDesktopLink()));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => positionNavIndicator(getActiveDesktopLink()));
    }
    window.addEventListener("load", () => positionNavIndicator(getActiveDesktopLink()));
    window.addEventListener("resize", () => positionNavIndicator(getActiveDesktopLink()));

    desktopNavLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => positionNavIndicator(link));
      link.addEventListener("focus", () => positionNavIndicator(link));
    });

    desktopNav.addEventListener("mouseleave", () => {
      positionNavIndicator(getActiveDesktopLink());
    });
  }

  allNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        allNavLinks.forEach((item) => {
          item.classList.toggle("is-active", item.getAttribute("href") === href);
        });
        positionNavIndicator(getActiveDesktopLink());
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 2.5. Zero-Reflow Scroll-Adaptive Header (Dark <-> Light Surface Bands)
  // ---------------------------------------------------------------------------
  const siteHeader = document.getElementById("siteHeader");
  const themedNodes = Array.from(document.querySelectorAll("[data-header-theme]"));

  let themedBands = [];
  let headerProbeOffset = 50;
  let lastScrolled = null;
  let lastLight = null;

  const measureThreshold = () => {
    const headerH = siteHeader ? siteHeader.offsetHeight : 72;
    headerProbeOffset = Math.round(headerH * 0.65);
    themedBands = themedNodes.map((el) => {
      const rect = el.getBoundingClientRect();
      const top = rect.top + (window.scrollY || window.pageYOffset || 0);
      return {
        top,
        bottom: top + el.offsetHeight,
        theme: el.getAttribute("data-header-theme"),
      };
    });
  };

  const applyHeaderClasses = (scrolled, isLight) => {
    if (!siteHeader) return;
    if (scrolled !== lastScrolled || isLight !== lastLight) {
      lastScrolled = scrolled;
      lastLight = isLight;
      siteHeader.classList.toggle("is-scrolled", scrolled);
      siteHeader.classList.toggle("is-light-surface", isLight);
    }
  };

  let headerTicking = false;
  const updateHeaderOnScroll = () => {
    headerTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const scrolled = y > 24;
    const probeY = y + headerProbeOffset;

    let activeBand = themedBands[0];
    for (let i = 0; i < themedBands.length; i += 1) {
      const band = themedBands[i];
      if (probeY >= band.top && probeY < band.bottom) {
        activeBand = band;
        break;
      }
      if (probeY >= band.top) {
        activeBand = band;
      }
    }

    const isLight = Boolean(activeBand && activeBand.theme === "light");
    applyHeaderClasses(scrolled, isLight);
  };

  const onHeaderScroll = () => {
    if (!headerTicking) {
      headerTicking = true;
      requestAnimationFrame(updateHeaderOnScroll);
    }
  };

  measureThreshold();
  updateHeaderOnScroll();
  window.addEventListener("scroll", onHeaderScroll, { passive: true });
  window.addEventListener("load", () => {
    measureThreshold();
    updateHeaderOnScroll();
  });
  window.addEventListener("resize", () => {
    measureThreshold();
    updateHeaderOnScroll();
  }, { passive: true });

  // ---------------------------------------------------------------------------
  // 2.75. Scroll Reveal Observer for Sections Below Hero
  // ---------------------------------------------------------------------------
  const animatedBlocks = document.querySelectorAll("[data-animate]");
  const aboutSection = document.getElementById("about-section");

  if (animatedBlocks.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      animatedBlocks.forEach((el) => el.classList.add("is-visible"));
      if (aboutSection) aboutSection.classList.add("is-in-view");
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              const parentSection = entry.target.closest(".about-section, .roadmap-section");
              if (parentSection) parentSection.classList.add("is-in-view");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
      );

      animatedBlocks.forEach((el) => revealObserver.observe(el));
    }
  }

  // ---------------------------------------------------------------------------
  // 2.85. Interactive Clinical Roadmap Horizontal Rail & Node Sync
  // ---------------------------------------------------------------------------
  const roadmapSection = document.getElementById("roadmap-section");
  const roadmapCards = document.querySelectorAll(".roadmap-card");
  const roadmapSteps = document.querySelectorAll(".roadmap-step");
  const railPercentages = {
    1: "0%",
    2: "33.33%",
    3: "66.67%",
    4: "100%",
  };

  const setActiveRoadmapPhase = (stepNum) => {
    if (!roadmapSection) return;
    const step = Number(stepNum) || 4;
    roadmapSection.style.setProperty("--rail-fill", railPercentages[step] || "100%");

    roadmapSteps.forEach((stepEl) => {
      const nodeNum = Number(stepEl.getAttribute("data-step-node"));
      stepEl.classList.toggle("is-lit", nodeNum <= step);
      stepEl.classList.toggle("is-current", nodeNum === step);
    });

    roadmapCards.forEach((card) => {
      const cardNum = Number(card.getAttribute("data-step"));
      card.classList.toggle("is-highlighted", cardNum === step && step !== 4);
    });
  };

  if (roadmapSection && roadmapCards.length) {
    let lockedPhase = 4;
    setActiveRoadmapPhase(4);

    roadmapCards.forEach((card) => {
      const stepNum = Number(card.getAttribute("data-step"));
      card.addEventListener("mouseenter", () => setActiveRoadmapPhase(stepNum));
      card.addEventListener("focus", () => setActiveRoadmapPhase(stepNum));
      card.addEventListener("click", () => {
        lockedPhase = stepNum;
        setActiveRoadmapPhase(stepNum);
      });
    });

    roadmapSection.addEventListener("mouseleave", () => {
      setActiveRoadmapPhase(lockedPhase);
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Subtle 3D Glass Card Tilt & Background Parallax on Desktop Pointer
  // ---------------------------------------------------------------------------
  const hero = document.querySelector(".hero");
  const glassCard = document.getElementById("glassCard");
  const heroBgImage = document.getElementById("heroBgImage");

  if (!prefersReducedMotion && hero && glassCard && window.matchMedia("(pointer: fine)").matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const animateTilt = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      if (window.innerWidth > 900) {
        const rotateY = currentX * 7;
        const rotateX = -currentY * 6;
        glassCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;

        if (heroBgImage) {
          const moveX = -currentX * 8;
          const moveY = -currentY * 6;
          heroBgImage.style.transform = `scale(1.02) translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0)`;
        }
      }

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = requestAnimationFrame(animateTilt);
      } else {
        rafId = null;
      }
    };

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!rafId) {
        rafId = requestAnimationFrame(animateTilt);
      }
    });

    hero.addEventListener("mouseleave", () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = requestAnimationFrame(animateTilt);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Appointment Modal Interaction
  // ---------------------------------------------------------------------------
  const bookingModal = document.getElementById("bookingModal");
  const closeBookingModal = document.getElementById("closeBookingModal");
  const openBookingTriggers = document.querySelectorAll("[data-open-booking]");
  const bookingForm = document.getElementById("bookingForm");
  const formStatus = document.getElementById("formStatus");
  const preferredDate = document.getElementById("preferredDate");

  if (preferredDate) {
    preferredDate.min = new Date().toISOString().split("T")[0];
  }

  const toggleModal = (open) => {
    if (!bookingModal) return;
    bookingModal.classList.toggle("is-open", open);
    bookingModal.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      const firstInput = document.getElementById("patientName");
      setTimeout(() => firstInput && firstInput.focus(), 120);
    }
  };

  const concernType = document.getElementById("concernType");

  openBookingTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const concern = btn.getAttribute("data-concern");
      if (concern && concernType) {
        concernType.value = concern;
      }
      setMenuOpen(false);
      toggleModal(true);
    });
  });

  if (closeBookingModal) {
    closeBookingModal.addEventListener("click", () => toggleModal(false));
  }

  if (bookingModal) {
    bookingModal.addEventListener("click", (e) => {
      if (e.target === bookingModal) toggleModal(false);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenuOpen(false);
      toggleModal(false);
    }
  });

  if (bookingForm && formStatus) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("patientName")?.value.trim() || "Patient";
      formStatus.textContent = `Thank you, ${name}. Your consultation request has been received.`;
      bookingForm.reset();
      setTimeout(() => {
        formStatus.textContent = "";
        toggleModal(false);
      }, 2200);
    });
  }
});
