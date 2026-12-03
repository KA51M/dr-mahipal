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
      toggleServiceModal(false);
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

  // ---------------------------------------------------------------------------
  // 5. Services Page Detail Modal
  // ---------------------------------------------------------------------------
  const serviceDetailModal = document.getElementById("serviceDetailModal");
  const serviceDetailCard = document.getElementById("serviceDetailCard");
  const closeServiceDetailModal = document.getElementById("closeServiceDetailModal");
  const serviceDetailImg = document.getElementById("serviceDetailImg");
  const serviceDetailEyebrow = document.getElementById("serviceDetailEyebrow");
  const serviceDetailTitle = document.getElementById("serviceDetailTitle");
  const serviceDetailTagline = document.getElementById("serviceDetailTagline");
  const serviceDetailSummary = document.getElementById("serviceDetailSummary");
  const serviceDetailConditions = document.getElementById("serviceDetailConditions");
  const serviceDetailProcedures = document.getElementById("serviceDetailProcedures");
  const serviceDetailBookBtn = document.getElementById("serviceDetailBookBtn");
  const serviceTriggers = document.querySelectorAll("[data-service-modal]");

  const SERVICE_CATALOG = {
    "knee-hip": {
      theme: "light",
      image: "images/services/card-knee-hip.jpg",
      eyebrow: "LOWER EXTREMITY SPECIALTY",
      title: "Knee & Hip Care",
      tagline: "Move freely, without pain.",
      summary: "Comprehensive preservation and minimally invasive care designed to relieve joint pain, restore smooth kinematics, and protect natural cartilage.",
      concern: "joint",
      conditions: [
        "Osteoarthritis & cartilage wear",
        "Meniscus & ACL/PCL ligament tears",
        "Hip impingement & labral injuries",
        "Patellofemoral tracking pain",
      ],
      procedures: [
        "Arthroscopic keyhole knee repair",
        "Targeted biologics & viscosupplementation",
        "Joint-preserving osteotomy",
        "Guided strength & gait rehabilitation",
      ],
    },
    spine: {
      theme: "dark",
      image: "images/services/card-spine.jpg",
      eyebrow: "AXIAL & POSTURE CARE",
      title: "Spine Care",
      tagline: "Better posture. A healthier you.",
      summary: "Precision diagnosis and structured non-surgical or micro-surgical treatment for cervical, thoracic, and lumbar spinal conditions.",
      concern: "spine",
      conditions: [
        "Lumbar & cervical disc herniation",
        "Sciatica & nerve root compression",
        "Spinal stenosis & spondylosis",
        "Postural strain & facet arthritis",
      ],
      procedures: [
        "High-resolution MRI correlation",
        "Targeted epidural & nerve block relief",
        "Minimally invasive microdiscectomy",
        "Core stabilization & posture rehab",
      ],
    },
    shoulder: {
      theme: "light",
      image: "images/services/card-shoulder.jpg",
      eyebrow: "UPPER EXTREMITY CARE",
      title: "Shoulder Care",
      tagline: "Get back to active living.",
      summary: "Restoring overhead reach, rotator cuff strength, and joint stability so you can return comfortably to work, sleep, and sport.",
      concern: "sports",
      conditions: [
        "Rotator cuff tears & tendinitis",
        "Frozen shoulder (adhesive capsulitis)",
        "Recurrent shoulder dislocation",
        "AC joint separation & impingement",
      ],
      procedures: [
        "Arthroscopic rotator cuff repair",
        "Bankart labral stabilization",
        "Ultrasound-guided joint injections",
        "Progressive scapular physiotherapy",
      ],
    },
    sports: {
      theme: "dark",
      image: "images/services/card-sports.jpg",
      eyebrow: "ATHLETIC PERFORMANCE & RECOVERY",
      title: "Sports Injury Management",
      tagline: "Recover. Perform. Excel.",
      summary: "Evidence-based ligament reconstruction, injury prevention, and milestone-driven return-to-sport protocols for athletes at every level.",
      concern: "sports",
      conditions: [
        "ACL, MCL & multi-ligament injuries",
        "Meniscal tears & cartilage defects",
        "Runner's knee & stress fractures",
        "Muscle, tendon & ankle sprains",
      ],
      procedures: [
        "Anatomic arthroscopic reconstruction",
        "PRP & biologic tissue support",
        "Biomechanics & movement screening",
        "Sport-specific return conditioning",
      ],
    },
    "hand-wrist": {
      theme: "light",
      image: "images/services/card-hand-wrist.jpg",
      eyebrow: "FINE MOTOR & NERVE CARE",
      title: "Hand & Wrist Care",
      tagline: "Feel stronger in every move.",
      summary: "Delicate micro-surgical and conservative care focused on preserving grip strength, dexterity, and pain-free hand function.",
      concern: "hand",
      conditions: [
        "Carpal tunnel & nerve compression",
        "Trigger finger & tendonitis",
        "Distal radius & scaphoid fractures",
        "Ganglion cysts & wrist instability",
      ],
      procedures: [
        "Mini-open nerve decompression",
        "Precision fracture fixation",
        "Tendon sheath release",
        "Custom splinting & hand therapy",
      ],
    },
    "foot-ankle": {
      theme: "dark",
      image: "images/services/card-foot-ankle.jpg",
      eyebrow: "GAIT & STABILITY CARE",
      title: "Foot & Ankle Care",
      tagline: "Step forward with ease.",
      summary: "Targeted alignment and ligament reconstruction to stabilize every step and relieve chronic ankle, heel, and forefoot pain.",
      concern: "foot",
      conditions: [
        "Chronic ankle instability & sprains",
        "Achilles tendonitis & ruptures",
        "Plantar fasciitis & heel spurs",
        "Ankle fractures & cartilage lesions",
      ],
      procedures: [
        "Ankle arthroscopy & impingement release",
        "Lateral ligament reconstruction",
        "Minimally invasive tendon repair",
        "Custom orthotic & balance rehab",
      ],
    },
    fracture: {
      theme: "light",
      image: "images/services/card-fracture.jpg",
      eyebrow: "TRAUMA & BONE FIXATION",
      title: "Fracture Care",
      tagline: "Heal better, move sooner.",
      summary: "Rapid, anatomically precise stabilization of complex bone fractures to promote strong union and early safe mobilization.",
      concern: "spine",
      conditions: [
        "Long bone & peri-articular fractures",
        "Complex upper & lower limb trauma",
        "Non-union & mal-union corrections",
        "Pediatric & fragility fractures",
      ],
      procedures: [
        "Minimally invasive plating & nailing",
        "Anatomic joint surface reconstruction",
        "Functional bracing & casting",
        "Early range-of-motion protocols",
      ],
    },
    "joint-replacement": {
      theme: "dark",
      image: "images/services/card-joint-replacement.jpg",
      eyebrow: "ADVANCED ARTHROPLASTY",
      title: "Joint Replacement",
      tagline: "Regain mobility with confidence.",
      summary: "Muscle-sparing total and partial joint replacement engineered for natural kinematics, lasting implant longevity, and confident walking.",
      concern: "joint",
      conditions: [
        "End-stage knee osteoarthritis",
        "Severe hip arthritis & AVN",
        "Rheumatoid & post-traumatic arthritis",
        "Failed prior joint implants",
      ],
      procedures: [
        "Total & partial knee replacement",
        "Total hip arthroplasty",
        "Precision alignment & soft-tissue balance",
        "Rapid-recovery walking protocols",
      ],
    },
    "bone-health": {
      theme: "light",
      image: "images/services/card-bone-health.jpg",
      eyebrow: "PREVENTIVE SKELETAL CARE",
      title: "Bone Health & Osteoporosis",
      tagline: "Stronger bones, a healthier you.",
      summary: "Proactive screening, metabolic evaluation, and bone-strengthening therapy to safeguard bone density and prevent fragility fractures.",
      concern: "bone",
      conditions: [
        "Osteopenia & osteoporosis",
        "Vitamin D & calcium deficiency",
        "Vertebral & hip fragility risk",
        "Post-menopausal bone loss",
      ],
      procedures: [
        "DEXA bone mineral density review",
        "Metabolic & nutritional workup",
        "Targeted anti-resorptive therapy",
        "Fall-prevention & resistance coaching",
      ],
    },
  };

  let activeServiceConcern = "general";

  function toggleServiceModal(open) {
    if (!serviceDetailModal) return;
    serviceDetailModal.classList.toggle("is-open", open);
    serviceDetailModal.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open && closeServiceDetailModal) {
      setTimeout(() => closeServiceDetailModal.focus(), 100);
    }
  }

  if (serviceDetailModal && serviceTriggers.length) {
    serviceTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const key = trigger.getAttribute("data-service-modal");
        const data = SERVICE_CATALOG[key];
        if (!data) return;

        activeServiceConcern = data.concern;
        if (serviceDetailCard) {
          serviceDetailCard.classList.toggle("is-light-detail", data.theme === "light");
          serviceDetailCard.classList.toggle("is-dark-detail", data.theme !== "light");
        }
        if (serviceDetailImg && data.image) {
          serviceDetailImg.src = data.image;
          serviceDetailImg.alt = data.title;
        }
        if (serviceDetailEyebrow) serviceDetailEyebrow.textContent = data.eyebrow;
        if (serviceDetailTitle) serviceDetailTitle.textContent = data.title;
        if (serviceDetailTagline) serviceDetailTagline.textContent = data.tagline || "";
        if (serviceDetailSummary) serviceDetailSummary.textContent = data.summary;

        if (serviceDetailConditions) {
          serviceDetailConditions.innerHTML = data.conditions
            .map((item) => `<li>${item}</li>`)
            .join("");
        }
        if (serviceDetailProcedures) {
          serviceDetailProcedures.innerHTML = data.procedures
            .map((item) => `<li>${item}</li>`)
            .join("");
        }

        toggleServiceModal(true);
      });
    });

    if (closeServiceDetailModal) {
      closeServiceDetailModal.addEventListener("click", () => toggleServiceModal(false));
    }

    serviceDetailModal.addEventListener("click", (e) => {
      if (e.target === serviceDetailModal) toggleServiceModal(false);
    });

    if (serviceDetailBookBtn) {
      serviceDetailBookBtn.addEventListener("click", () => {
        toggleServiceModal(false);
        if (concernType) {
          concernType.value = activeServiceConcern;
        }
        toggleModal(true);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Services Search Bar, Category Filter Pills & "List" Directory Panel
  // ---------------------------------------------------------------------------
  const serviceSearchInput = document.getElementById("serviceSearchInput");
  const serviceSearchClear = document.getElementById("serviceSearchClear");
  const servicesEmptyState = document.getElementById("servicesEmptyState");
  const servicesEmptyDesc = document.getElementById("servicesEmptyDesc");
  const servicesResetSearch = document.getElementById("servicesResetSearch");
  const servicesListToggle = document.getElementById("servicesListToggle");
  const servicesListPanel = document.getElementById("servicesListPanel");
  const servicesListClose = document.getElementById("servicesListClose");
  const servicesDirectoryGrid = document.getElementById("servicesDirectoryGrid");
  const servicesToolbarWrap = document.getElementById("servicesToolbarWrap");
  const filterButtons = Array.from(document.querySelectorAll("#servicesFilterGroup .btn-service-filter"));
  const serviceCards = Array.from(document.querySelectorAll("#servicesGrid .service-card"));

  let activeCategoryFilter = "all";

  const setActiveFilterButton = (filterValue) => {
    activeCategoryFilter = filterValue || "all";
    filterButtons.forEach((btn) => {
      const isMatch = btn.getAttribute("data-filter") === activeCategoryFilter;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  };

  const applyServiceFilter = () => {
    if (!serviceCards.length) return;
    const rawQuery = serviceSearchInput ? serviceSearchInput.value : "";
    const query = rawQuery.trim().toLowerCase();
    let visibleCount = 0;

    serviceCards.forEach((card) => {
      const title = card.querySelector(".service-card-title")?.textContent.toLowerCase() || "";
      const desc = card.querySelector(".service-card-desc")?.textContent.toLowerCase() || "";
      const keywords = (card.getAttribute("data-keywords") || "").toLowerCase();
      const category = card.getAttribute("data-category") || "";

      const matchesCategory = activeCategoryFilter === "all" || category === activeCategoryFilter;
      const matchesQuery = !query || title.includes(query) || desc.includes(query) || keywords.includes(query);
      const matched = matchesCategory && matchesQuery;

      card.classList.toggle("is-filtered-out", !matched);
      if (matched) {
        card.classList.add("is-visible");
        visibleCount += 1;
      }
    });

    if (serviceSearchClear) {
      serviceSearchClear.hidden = query.length === 0;
    }

    if (servicesEmptyState) {
      servicesEmptyState.hidden = visibleCount > 0;
      if (servicesEmptyDesc && visibleCount === 0) {
        servicesEmptyDesc.textContent = query
          ? `No orthopedic services matched "${rawQuery.trim()}".`
          : "No orthopedic services found in this category.";
      }
    }
  };

  if (serviceSearchInput) {
    serviceSearchInput.addEventListener("input", applyServiceFilter);
  }

  if (filterButtons.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filterVal = btn.getAttribute("data-filter") || "all";
        setActiveFilterButton(filterVal);
        applyServiceFilter();
      });
    });
  }

  const resetServiceSearch = () => {
    if (serviceSearchInput) {
      serviceSearchInput.value = "";
    }
    setActiveFilterButton("all");
    applyServiceFilter();
    if (serviceSearchInput) {
      serviceSearchInput.focus();
    }
  };

  if (serviceSearchClear) {
    serviceSearchClear.addEventListener("click", () => {
      if (serviceSearchInput) {
        serviceSearchInput.value = "";
        applyServiceFilter();
        serviceSearchInput.focus();
      }
    });
  }

  if (servicesResetSearch) {
    servicesResetSearch.addEventListener("click", resetServiceSearch);
  }

  const setListPanelOpen = (isOpen) => {
    if (!servicesListToggle || !servicesListPanel) return;
    servicesListToggle.setAttribute("aria-expanded", String(isOpen));
    servicesListPanel.setAttribute("aria-hidden", String(!isOpen));
    servicesListPanel.classList.toggle("is-open", isOpen);
  };

  let spotlightTimer = null;

  if (servicesDirectoryGrid && serviceCards.length) {
    servicesDirectoryGrid.innerHTML = serviceCards
      .map((card, index) => {
        const key = card.getAttribute("data-service-key") || "";
        const title = card.querySelector(".service-card-title")?.textContent.trim() || "";
        const desc = card.querySelector(".service-card-desc")?.textContent.trim() || "";
        const num = String(index + 1).padStart(2, "0");

        return `
          <li>
            <button type="button" class="services-dir-item" data-jump-service="${key}">
              <span class="services-dir-left">
                <span class="services-dir-num">${num}</span>
                <span class="services-dir-text">
                  <span class="services-dir-name">${title}</span>
                  <span class="services-dir-tag">${desc}</span>
                </span>
              </span>
              <svg class="services-dir-arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="4" y1="10" x2="16" y2="10"></line>
                <polyline points="11 5 16 10 11 15"></polyline>
              </svg>
            </button>
          </li>
        `;
      })
      .join("");

    servicesDirectoryGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-service]");
      if (!btn) return;
      const key = btn.getAttribute("data-jump-service");
      const targetCard = serviceCards.find((c) => c.getAttribute("data-service-key") === key);
      if (!targetCard) return;

      // Reset search and category filters so target card is visible
      if (serviceSearchInput) {
        serviceSearchInput.value = "";
      }
      setActiveFilterButton("all");
      applyServiceFilter();

      setListPanelOpen(false);
      targetCard.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });

      serviceCards.forEach((c) => c.classList.remove("is-spotlighted"));
      targetCard.classList.add("is-spotlighted");
      clearTimeout(spotlightTimer);
      spotlightTimer = setTimeout(() => {
        targetCard.classList.remove("is-spotlighted");
      }, 2200);
    });
  }

  if (servicesListToggle && servicesListPanel) {
    servicesListToggle.addEventListener("click", () => {
      const isCurrentlyOpen = servicesListToggle.getAttribute("aria-expanded") === "true";
      setListPanelOpen(!isCurrentlyOpen);
    });
  }

  if (servicesListClose) {
    servicesListClose.addEventListener("click", () => setListPanelOpen(false));
  }

  document.addEventListener("click", (e) => {
    if (
      servicesListPanel &&
      servicesListPanel.classList.contains("is-open") &&
      servicesToolbarWrap &&
      !servicesToolbarWrap.contains(e.target)
    ) {
      setListPanelOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setListPanelOpen(false);
    }
  });

  // ---------------------------------------------------------------------------
  // 7. Contact Page Interactions (Inquiry Form Dropdown & FAQ Accordion)
  // ---------------------------------------------------------------------------
  const contactConcern = document.getElementById("contactConcern");
  const contactPageForm = document.getElementById("contactPageForm");
  const contactPageStatus = document.getElementById("contactPageStatus");
  if (contactPageForm && contactPageStatus) {
    contactPageForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName")?.value.trim() || "Patient";
      const concern = contactConcern?.value || "orthopedic";
      contactPageStatus.textContent = `Thank you, ${name}. Your ${concern} inquiry has been received—our Valsad clinic desk will reach out shortly.`;
      contactPageForm.reset();
    });
  }

  const faqAccordion = document.getElementById("contactFaqAccordion");
  if (faqAccordion) {
    const faqItems = faqAccordion.querySelectorAll(".faq-item");
    faqItems.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open");
        faqItems.forEach((other) => {
          other.classList.remove("is-open");
          const otherBtn = other.querySelector(".faq-trigger");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        });
        item.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));
      });
    });
  }
});
