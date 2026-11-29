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
    // Initialize position after fonts/layout settle
    requestAnimationFrame(() => positionNavIndicator(getActiveDesktopLink()));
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
  // 2.5. Scroll-Adaptive Header & Light-Background Logo Contrast Detection
  // ---------------------------------------------------------------------------
  const siteHeader = document.getElementById("siteHeader");
  const heroSection = document.querySelector(".hero");

  const getRgbBrightness = (colorStr) => {
    const match = colorStr && colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return null;
    const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
    if (alpha < 0.25) return null;
    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const detectLightSurfaceUnderHeader = () => {
    if (!siteHeader) return false;
    const headerHeight = siteHeader.offsetHeight || 80;

    // Check element directly below the header center (temporarily ignore pointer-events on header)
    const prevPointerEvents = siteHeader.style.pointerEvents;
    siteHeader.style.pointerEvents = "none";
    const sampleY = Math.min(window.innerHeight - 1, Math.round(headerHeight * 0.65));
    let el = document.elementFromPoint(Math.round(window.innerWidth / 2), sampleY);
    siteHeader.style.pointerEvents = prevPointerEvents;

    while (el && el !== document.documentElement) {
      if (el.dataset && el.dataset.headerTheme === "light") return true;
      if (el.dataset && el.dataset.headerTheme === "dark") return false;
      const bg = window.getComputedStyle(el).backgroundColor;
      const brightness = getRgbBrightness(bg);
      if (brightness !== null) {
        return brightness > 165;
      }
      el = el.parentElement;
    }

    // Fallback: if scrolled past the dark hero into standard light page sections
    if (heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      if (heroRect.bottom <= headerHeight * 0.7) {
        return true;
      }
    }
    return false;
  };

  let headerTicking = false;
  const updateHeaderState = () => {
    headerTicking = false;
    if (!siteHeader) return;
    const scrolled = window.scrollY > 24;
    const lightSurface = detectLightSurfaceUnderHeader();
    siteHeader.classList.toggle("is-scrolled", scrolled && !lightSurface);
    siteHeader.classList.toggle("is-light-surface", lightSurface);
  };

  const onHeaderScroll = () => {
    if (!headerTicking) {
      headerTicking = true;
      requestAnimationFrame(updateHeaderState);
    }
  };

  window.addEventListener("scroll", onHeaderScroll, { passive: true });
  window.addEventListener("resize", onHeaderScroll, { passive: true });
  updateHeaderState();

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
              const parentSection = entry.target.closest(".about-section");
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

  openBookingTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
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
