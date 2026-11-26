/**
 * Blackthorn Lodge — Lightweight Interactive Scripts
 * Pure vanilla JavaScript, zero external dependencies.
 */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     0. Modal Scroll Lock Helper (prevents page scroll / jump when open)
     ------------------------------------------------------------------------ */
  let modalLockCount = 0;
  let lastTriggerBeforeModal = null;

  const lockPageScroll = () => {
    if (modalLockCount === 0) {
      lastTriggerBeforeModal = document.activeElement;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
      document.documentElement.classList.add("modal-open");
      document.body.classList.add("modal-open");
    }
    modalLockCount += 1;
  };

  const unlockPageScroll = () => {
    modalLockCount = Math.max(0, modalLockCount - 1);
    if (modalLockCount === 0) {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
      document.body.style.paddingRight = "";
      if (lastTriggerBeforeModal && typeof lastTriggerBeforeModal.focus === "function") {
        try {
          lastTriggerBeforeModal.focus({ preventScroll: true });
        } catch (_) {
          // Ignore focus errors if element was detached
        }
      }
      lastTriggerBeforeModal = null;
    }
  };

  const openModalDialog = (dialog) => {
    if (!dialog || typeof dialog.showModal !== "function" || dialog.open) {
      return;
    }
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    lockPageScroll();
    dialog.showModal();
    if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
      window.scrollTo(scrollX, scrollY);
    }
  };

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.querySelector("[data-header]");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("site-header--scrolled", window.scrollY > 16);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector("[data-nav-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const navBackdrop = document.querySelector("[data-nav-backdrop]");
  const navClose = document.querySelector("[data-nav-close]");

  if (navToggle && mobileNav && navBackdrop) {
    let lastFocused = null;

    const openDrawer = () => {
      lastFocused = document.activeElement;
      mobileNav.classList.add("is-open");
      navBackdrop.classList.add("is-open");
      mobileNav.setAttribute("aria-hidden", "false");
      navToggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("nav-open");
      if (navClose) {
        navClose.focus();
      }
    };

    const closeDrawer = (restoreFocus = true) => {
      mobileNav.classList.remove("is-open");
      navBackdrop.classList.remove("is-open");
      mobileNav.setAttribute("aria-hidden", "true");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
      if (restoreFocus && lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    navToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.contains("is-open");
      if (isOpen) {
        closeDrawer(true);
      } else {
        openDrawer();
      }
    });

    if (navClose) {
      navClose.addEventListener("click", () => closeDrawer(true));
    }

    navBackdrop.addEventListener("click", () => closeDrawer(true));

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeDrawer(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileNav.classList.contains("is-open")) {
        closeDrawer(true);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1100 && mobileNav.classList.contains("is-open")) {
        closeDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2b. FAQ Expand / Collapse All Toggle
     ------------------------------------------------------------------------ */
  const faqToggleBtn = document.querySelector("[data-faq-toggle-all]");
  if (faqToggleBtn) {
    const faqItems = Array.from(document.querySelectorAll(".faq-item"));
    const syncToggleLabel = () => {
      const allOpen = faqItems.length > 0 && faqItems.every((item) => item.open);
      faqToggleBtn.textContent = allOpen ? "Collapse All Answers" : "Expand All Answers";
      faqToggleBtn.setAttribute("aria-expanded", String(allOpen));
    };

    faqToggleBtn.addEventListener("click", () => {
      const shouldOpen = !faqItems.every((item) => item.open);
      faqItems.forEach((item) => {
        item.open = shouldOpen;
      });
      syncToggleLabel();
    });

    faqItems.forEach((item) => {
      item.addEventListener("toggle", syncToggleLabel);
    });

    syncToggleLabel();
  }

  /* ------------------------------------------------------------------------
     3. Guest Reviews Carousel
     ------------------------------------------------------------------------ */
  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const track = carousel.querySelector("[data-carousel-track]");
    const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
    const prevBtn = carousel.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]");
    const dots = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
    const counter = carousel.querySelector("[data-carousel-counter]");
    const liveStatus = carousel.querySelector("[data-carousel-status]");

    if (track && slides.length > 0) {
      let currentIndex = 0;
      let touchStartX = 0;
      let touchEndX = 0;

      const formatNumber = (num) => String(num).padStart(2, "0");

      const updateCarousel = (newIndex) => {
        const total = slides.length;
        currentIndex = ((newIndex % total) + total) % total;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        slides.forEach((slide, idx) => {
          const isActive = idx === currentIndex;
          slide.setAttribute("aria-hidden", String(!isActive));
        });

        dots.forEach((dot, idx) => {
          const isSelected = idx === currentIndex;
          dot.setAttribute("aria-selected", String(isSelected));
          dot.tabIndex = isSelected ? 0 : -1;
        });

        if (counter) {
          counter.textContent = `${formatNumber(currentIndex + 1)} / ${formatNumber(total)}`;
        }

        if (liveStatus) {
          liveStatus.textContent = `Showing guest review ${currentIndex + 1} of ${total}`;
        }
      };

      if (prevBtn) {
        prevBtn.addEventListener("click", () => updateCarousel(currentIndex - 1));
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", () => updateCarousel(currentIndex + 1));
      }

      dots.forEach((dot, idx) => {
        dot.addEventListener("click", () => updateCarousel(idx));
        dot.addEventListener("keydown", (event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            const next = (idx + 1) % slides.length;
            updateCarousel(next);
            dots[next].focus();
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            const prev = (idx - 1 + slides.length) % slides.length;
            updateCarousel(prev);
            dots[prev].focus();
          }
        });
      });

      carousel.addEventListener("keydown", (event) => {
        if (event.target.closest("[data-carousel-dots]")) {
          return;
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          updateCarousel(currentIndex + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          updateCarousel(currentIndex - 1);
        }
      });

      track.addEventListener(
        "touchstart",
        (event) => {
          touchStartX = event.changedTouches[0].screenX;
        },
        { passive: true }
      );

      track.addEventListener(
        "touchend",
        (event) => {
          touchEndX = event.changedTouches[0].screenX;
          const deltaX = touchEndX - touchStartX;
          if (Math.abs(deltaX) >= 40) {
            if (deltaX < 0) {
              updateCarousel(currentIndex + 1);
            } else {
              updateCarousel(currentIndex - 1);
            }
          }
        },
        { passive: true }
      );

      updateCarousel(0);
    }
  }

  /* ------------------------------------------------------------------------
     4. Gallery Filter & Lightbox Dialog (with Bedroom/Ensuite Switcher)
     ------------------------------------------------------------------------ */
  const gallerySection = document.querySelector("[data-gallery]");
  if (gallerySection) {
    const galleryGrid = gallerySection.querySelector(".gallery-grid");
    const filterButtons = Array.from(gallerySection.querySelectorAll("[data-filter]"));
    const items = Array.from(gallerySection.querySelectorAll(".gallery-item"));
    const originalOrder = items.slice();
    const lightbox = document.querySelector("[data-lightbox]");
    const lightboxStage = lightbox ? lightbox.querySelector("[data-lightbox-stage]") : null;
    const lightboxImg = lightbox ? lightbox.querySelector("[data-lightbox-img]") : null;
    const lightboxSwitcher = lightbox ? lightbox.querySelector("[data-lightbox-switcher]") : null;
    const lightboxPills = lightbox ? Array.from(lightbox.querySelectorAll("[data-lightbox-pill]")) : [];
    const lightboxTitle = lightbox ? lightbox.querySelector("[data-lightbox-title]") : null;
    const lightboxCaption = lightbox ? lightbox.querySelector("[data-lightbox-caption]") : null;
    const lightboxClose = lightbox ? lightbox.querySelector("[data-lightbox-close]") : null;
    const lightboxPrev = lightbox ? lightbox.querySelector("[data-lightbox-prev]") : null;
    const lightboxNext = lightbox ? lightbox.querySelector("[data-lightbox-next]") : null;

    let activeLightboxIndex = 0;
    let activeRoomView = 0; // 0 = Bedroom, 1 = Ensuite

    const getVisibleItems = () => {
      const currentItems = galleryGrid
        ? Array.from(galleryGrid.querySelectorAll(".gallery-item"))
        : items;
      return currentItems.filter((item) => !item.hidden);
    };

    const applyFilter = (filterValue) => {
      filterButtons.forEach((other) => {
        other.setAttribute("aria-pressed", String(other.getAttribute("data-filter") === filterValue));
      });

      if (galleryGrid) {
        if (filterValue === "floor-2") {
          const ordered = originalOrder.slice().sort((a, b) => {
            const aCats = (a.getAttribute("data-categories") || "").split(/\s+/);
            const bCats = (b.getAttribute("data-categories") || "").split(/\s+/);
            const aRank = aCats.includes("terrace") ? 1 : 0;
            const bRank = bCats.includes("terrace") ? 1 : 0;
            if (aRank !== bRank) {
              return aRank - bRank;
            }
            return originalOrder.indexOf(a) - originalOrder.indexOf(b);
          });
          ordered.forEach((item) => galleryGrid.appendChild(item));
        } else {
          originalOrder.forEach((item) => galleryGrid.appendChild(item));
        }
      }

      items.forEach((item) => {
        const raw = item.getAttribute("data-categories") || item.getAttribute("data-category") || "";
        const categories = raw.split(/\s+/).filter(Boolean);
        item.hidden = filterValue !== "all" && !categories.includes(filterValue);
      });
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyFilter(btn.getAttribute("data-filter") || "all");
      });
    });

    const applyRoomView = (item, viewIndex) => {
      if (!lightboxImg || !item) {
        return;
      }
      const img = item.querySelector("img");
      const titleEl = item.querySelector(".gallery-item__title");
      const descEl = item.querySelector(".gallery-item__sub, .gallery-item__desc");
      const ensuiteSrc = item.getAttribute("data-ensuite-src");
      const hasEnsuite = Boolean(ensuiteSrc);

      activeRoomView = hasEnsuite && viewIndex === 1 ? 1 : 0;

      if (lightboxSwitcher) {
        lightboxSwitcher.hidden = !hasEnsuite;
      }
      if (lightboxStage) {
        lightboxStage.classList.toggle("is-switchable", hasEnsuite);
        if (hasEnsuite) {
          lightboxStage.setAttribute("title", "Click photograph to switch between Bedroom and Ensuite");
        } else {
          lightboxStage.removeAttribute("title");
        }
      }

      lightboxPills.forEach((pill, idx) => {
        pill.setAttribute("aria-pressed", String(idx === activeRoomView));
      });

      if (activeRoomView === 1 && hasEnsuite) {
        lightboxImg.src = ensuiteSrc;
        lightboxImg.alt = item.getAttribute("data-ensuite-alt") || (img ? img.alt : "");
        if (lightboxTitle) {
          lightboxTitle.textContent =
            item.getAttribute("data-ensuite-title") ||
            (titleEl ? `${titleEl.textContent} (Ensuite)` : "Ensuite");
        }
        if (lightboxCaption) {
          lightboxCaption.textContent =
            item.getAttribute("data-ensuite-caption") || (descEl ? descEl.textContent : "");
        }
      } else {
        if (img) {
          lightboxImg.src = img.getAttribute("src") || img.currentSrc || img.src;
          lightboxImg.alt = img.alt;
        }
        if (lightboxTitle) {
          lightboxTitle.textContent = titleEl ? titleEl.textContent : "Blackthorn Lodge";
        }
        if (lightboxCaption) {
          lightboxCaption.textContent = descEl ? descEl.textContent : "";
        }
      }
    };

    const renderLightboxItem = (visibleList, index, initialView = 0) => {
      if (!lightbox || !lightboxImg || visibleList.length === 0) {
        return;
      }
      const total = visibleList.length;
      activeLightboxIndex = ((index % total) + total) % total;
      const item = visibleList[activeLightboxIndex];
      applyRoomView(item, initialView);
    };

    if (lightbox && typeof lightbox.showModal === "function") {
      items.forEach((item) => {
        const trigger = item.querySelector("[data-lightbox-trigger]");
        if (trigger) {
          trigger.addEventListener("click", () => {
            const visible = getVisibleItems();
            const idx = visible.indexOf(item);
            renderLightboxItem(visible, idx >= 0 ? idx : 0, 0);
            openModalDialog(lightbox);
          });
        }
      });

      lightbox.addEventListener("close", unlockPageScroll);

      if (lightboxStage) {
        lightboxStage.addEventListener("click", (event) => {
          if (event.target.closest("[data-lightbox-prev], [data-lightbox-next]")) {
            return;
          }
          const visible = getVisibleItems();
          const currentItem = visible[activeLightboxIndex];
          if (!currentItem || !currentItem.getAttribute("data-ensuite-src")) {
            return;
          }
          const clickedPill = event.target.closest("[data-lightbox-pill]");
          if (clickedPill) {
            const targetView = Number(clickedPill.getAttribute("data-lightbox-pill")) || 0;
            const nextView = targetView === activeRoomView ? (activeRoomView + 1) % 2 : targetView;
            applyRoomView(currentItem, nextView);
          } else {
            applyRoomView(currentItem, (activeRoomView + 1) % 2);
          }
        });
      }

      if (lightboxPrev) {
        lightboxPrev.addEventListener("click", () => {
          renderLightboxItem(getVisibleItems(), activeLightboxIndex - 1, 0);
        });
      }

      if (lightboxNext) {
        lightboxNext.addEventListener("click", () => {
          renderLightboxItem(getVisibleItems(), activeLightboxIndex + 1, 0);
        });
      }

      if (lightboxClose) {
        lightboxClose.addEventListener("click", () => lightbox.close());
      }

      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
          lightbox.close();
        }
      });

      lightbox.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          renderLightboxItem(getVisibleItems(), activeLightboxIndex - 1, 0);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          renderLightboxItem(getVisibleItems(), activeLightboxIndex + 1, 0);
        }
      });

      const openFromHash = () => {
        const hashId = window.location.hash ? window.location.hash.slice(1) : "";
        if (!hashId) {
          return;
        }
        const targetItem = document.getElementById(hashId);
        if (targetItem && items.includes(targetItem)) {
          applyFilter("all");
          targetItem.scrollIntoView({ behavior: "smooth", block: "center" });
          const params = new URLSearchParams(window.location.search);
          const requestedView = params.get("view") === "ensuite" ? 1 : 0;
          const visible = getVisibleItems();
          const idx = visible.indexOf(targetItem);
          renderLightboxItem(visible, idx >= 0 ? idx : 0, requestedView);
          if (!lightbox.open) {
            openModalDialog(lightbox);
          }
        }
      };

      openFromHash();
      window.addEventListener("hashchange", openFromHash);
    }
  }

  /* ------------------------------------------------------------------------
     5. Footer Legal, Privacy & Cookie Dialog
     ------------------------------------------------------------------------ */
  const legalDialog = document.querySelector("[data-legal-dialog]");
  const legalTriggers = document.querySelectorAll("[data-legal-trigger]");

  if (legalDialog && typeof legalDialog.showModal === "function" && legalTriggers.length > 0) {
    const legalTitle = legalDialog.querySelector("[data-legal-title]");
    const legalBody = legalDialog.querySelector("[data-legal-body]");
    const legalClose = legalDialog.querySelector("[data-legal-close]");

    const legalContent = {
      privacy: {
        title: "Privacy Notice",
        paragraphs: [
          "Blackthorn Lodge operates this website purely as an informational brochure for prospective guests interested in staying in Holt, North Norfolk. We do not collect payment details or process bookings directly on this site.",
          "If you write to enquiries@blackthornlodge.co.uk, your contact details are used solely to respond to your accommodation enquiry. External booking requests are routed to our appointed Norfolk letting partner, whose own privacy policy applies once you leave this site."
        ]
      },
      cookies: {
        title: "Cookie Policy",
        paragraphs: [
          "This brochure website is built with lightweight static pages and does not set advertising, tracking, or analytics cookies.",
          "Essential browser session behaviour may be used purely to support navigation and page rendering. Should you proceed to our external letting agent via a booking link, their website will present its own cookie preferences."
        ]
      },
      legal: {
        title: "Legal & Booking Information",
        paragraphs: [
          "Blackthorn Lodge is a private boutique holiday-let property located in Holt, North Norfolk (NR25). All property details, floor descriptions, and local distance guides are provided in good faith for holiday planning.",
          "All reservations, availability calendars, security deposits, and booking terms are administered externally by our appointed letting agent."
        ]
      }
    };

    legalTriggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-legal-trigger");
        const entry = legalContent[key];
        if (!entry) {
          return;
        }
        if (legalTitle) {
          legalTitle.textContent = entry.title;
        }
        if (legalBody) {
          legalBody.innerHTML = entry.paragraphs.map((text) => `<p>${text}</p>`).join("");
        }
        openModalDialog(legalDialog);
      });
    });

    legalDialog.addEventListener("close", unlockPageScroll);

    if (legalClose) {
      legalClose.addEventListener("click", () => legalDialog.close());
    }

    legalDialog.addEventListener("click", (event) => {
      if (event.target === legalDialog) {
        legalDialog.close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Top-Floor Bedroom & Ensuite Click-to-Switch (No Autoscroll)
     ------------------------------------------------------------------------ */
  const mediaSwitchers = Array.from(document.querySelectorAll("[data-media-switcher]"));
  if (mediaSwitchers.length > 0) {
    mediaSwitchers.forEach((switcher) => {
      const stage = switcher.querySelector("[data-switcher-stage]") || switcher.querySelector(".media-switcher__stage");
      const slides = Array.from(switcher.querySelectorAll("[data-switcher-slide]"));
      const pills = Array.from(switcher.querySelectorAll("[data-switcher-pill]"));
      const captionEl = switcher.querySelector("[data-switcher-caption]");

      if (!stage || slides.length < 2) {
        return;
      }

      let activeIndex = 0;

      const showSlide = (nextIndex) => {
        activeIndex = ((nextIndex % slides.length) + slides.length) % slides.length;
        slides.forEach((slide, idx) => {
          slide.classList.toggle("is-active", idx === activeIndex);
        });
        pills.forEach((pill, idx) => {
          pill.setAttribute("aria-pressed", String(idx === activeIndex));
        });
        if (captionEl) {
          const nextCaption = slides[activeIndex].getAttribute("data-caption");
          if (nextCaption) {
            captionEl.textContent = nextCaption;
          }
        }
      };

      stage.addEventListener("click", (event) => {
        const clickedPill = event.target.closest("[data-switcher-pill]");
        if (clickedPill) {
          const pillIdx = Number(clickedPill.getAttribute("data-switcher-pill")) || 0;
          const nextIdx = pillIdx === activeIndex ? (activeIndex + 1) % slides.length : pillIdx;
          showSlide(nextIdx);
        } else {
          showSlide(activeIndex + 1);
        }
      });

      stage.addEventListener("keydown", (event) => {
        if (event.target.closest("[data-switcher-pill]")) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showSlide(activeIndex + 1);
        }
      });

      showSlide(0);
    });
  }

  /* ------------------------------------------------------------------------
     7. Site-Wide Static Image Preview & Link to Gallery
     ------------------------------------------------------------------------ */
  const previewImages = Array.from(document.querySelectorAll("img[data-preview-gallery]"));
  if (previewImages.length > 0 && typeof HTMLDialogElement !== "undefined") {
    const previewDialog = document.createElement("dialog");
    previewDialog.className = "modal-dialog modal-dialog--lightbox";
    previewDialog.setAttribute("aria-labelledby", "site-preview-title");
    previewDialog.innerHTML = `
      <div class="modal-dialog__header">
        <h2 id="site-preview-title" data-site-preview-title>Photograph Preview</h2>
        <button class="modal-dialog__close" type="button" aria-label="Close photograph preview" data-site-preview-close>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="modal-dialog__body">
        <figure class="lightbox__figure">
          <div class="lightbox__stage">
            <img class="lightbox__img" src="" alt="" data-site-preview-img>
          </div>
          <div class="lightbox__bar">
            <p class="muted-text" data-site-preview-caption></p>
            <div class="lightbox__controls">
              <a class="btn btn--primary" href="gallery.html" data-site-preview-link>View in Gallery &rarr;</a>
            </div>
          </div>
        </figure>
      </div>
    `;
    document.body.appendChild(previewDialog);

    const previewTitleEl = previewDialog.querySelector("[data-site-preview-title]");
    const previewImgEl = previewDialog.querySelector("[data-site-preview-img]");
    const previewCaptionEl = previewDialog.querySelector("[data-site-preview-caption]");
    const previewLinkEl = previewDialog.querySelector("[data-site-preview-link]");
    const previewCloseBtn = previewDialog.querySelector("[data-site-preview-close]");

    const openSitePreview = (img) => {
      if (typeof previewDialog.showModal !== "function") {
        return;
      }
      const galleryHref = img.getAttribute("data-preview-gallery") || "gallery.html";
      const customTitle = img.getAttribute("data-preview-title");
      const figure = img.closest("figure");
      const card = img.closest("article");
      const captionEl = figure ? figure.querySelector("figcaption") : null;
      const headingEl = card ? card.querySelector("h3, h2") : null;

      previewImgEl.src = img.getAttribute("src") || img.currentSrc || img.src;
      previewImgEl.alt = img.alt || "";
      previewTitleEl.textContent =
        customTitle || (headingEl ? headingEl.textContent : "Blackthorn Lodge");
      previewCaptionEl.textContent = captionEl ? captionEl.textContent : img.alt || "";
      previewLinkEl.href = galleryHref;
      previewLinkEl.textContent = galleryHref.includes("#")
        ? "View in Gallery \u2192"
        : "Browse Full Gallery \u2192";

      openModalDialog(previewDialog);
    };

    previewDialog.addEventListener("close", unlockPageScroll);

    previewImages.forEach((img) => {
      const container = img.closest(".framed-media__frame, .editorial-card__media") || img.parentElement;
      if (!container) {
        return;
      }
      container.classList.add("previewable-media");
      container.setAttribute("tabindex", "0");
      container.setAttribute("role", "button");
      const labelTitle = img.getAttribute("data-preview-title") || img.alt || "photograph";
      container.setAttribute("aria-label", `Preview photograph: ${labelTitle}`);

      const badge = document.createElement("span");
      badge.className = "previewable-media__badge";
      badge.setAttribute("aria-hidden", "true");
      badge.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>`;
      container.appendChild(badge);

      container.addEventListener("click", () => openSitePreview(img));
      container.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openSitePreview(img);
        }
      });
    });

    if (previewCloseBtn) {
      previewCloseBtn.addEventListener("click", () => previewDialog.close());
    }

    previewDialog.addEventListener("click", (event) => {
      if (event.target === previewDialog) {
        previewDialog.close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Explore Norfolk — Dog-Friendly Filter & Universal Directions Popover
     ------------------------------------------------------------------------ */
  const explorePage = document.querySelector("[data-explore-page]");
  if (explorePage) {
    const dogFilterInput = explorePage.querySelector("[data-dog-filter]");
    const dogFilterStatus = explorePage.querySelector("[data-dog-filter-status]");
    const exploreSections = Array.from(explorePage.querySelectorAll("[data-explore-section]"));
    const exploreCards = Array.from(explorePage.querySelectorAll("[data-explore-card]"));

    if (dogFilterInput) {
      const applyDogFilter = () => {
        const onlyDogFriendly = dogFilterInput.checked;
        let visibleCount = 0;

        exploreCards.forEach((card) => {
          const isDogFriendly = card.getAttribute("data-dog-friendly") === "true";
          const shouldHide = onlyDogFriendly && !isDogFriendly;
          card.hidden = shouldHide;
          if (!shouldHide) {
            visibleCount += 1;
          }
        });

        exploreSections.forEach((section) => {
          const sectionCards = Array.from(section.querySelectorAll("[data-explore-card]"));
          const hasVisible = sectionCards.some((card) => !card.hidden);
          section.hidden = !hasVisible;
        });

        if (dogFilterStatus) {
          if (onlyDogFriendly) {
            dogFilterStatus.textContent = `Showing ${visibleCount} dog-friendly places and activities.`;
            dogFilterStatus.hidden = false;
          } else {
            dogFilterStatus.textContent = "";
            dogFilterStatus.hidden = true;
          }
        }
      };

      dogFilterInput.addEventListener("change", applyDogFilter);
      applyDogFilter();
    }

    const directionWraps = Array.from(explorePage.querySelectorAll("[data-directions]"));

    const closeAllDirectionMenus = (exceptWrap = null) => {
      directionWraps.forEach((wrap) => {
        if (wrap === exceptWrap) {
          return;
        }
        const toggle = wrap.querySelector("[data-directions-toggle]");
        const menu = wrap.querySelector("[data-directions-menu]");
        const card = wrap.closest(".card--explore");
        if (menu) {
          menu.hidden = true;
        }
        if (toggle) {
          toggle.setAttribute("aria-expanded", "false");
        }
        if (card) {
          card.classList.remove("is-menu-open");
        }
      });
    };

    directionWraps.forEach((wrap) => {
      const query = wrap.getAttribute("data-place-query") || wrap.getAttribute("data-place-name") || "Holt, Norfolk";
      const coords = wrap.getAttribute("data-place-coords") || "";
      const encodedQuery = encodeURIComponent(query);

      const appleLink = wrap.querySelector("[data-directions-apple]");
      const googleLink = wrap.querySelector("[data-directions-google]");
      const wazeLink = wrap.querySelector("[data-directions-waze]");
      const copyBtn = wrap.querySelector("[data-directions-copy]");
      const toggleBtn = wrap.querySelector("[data-directions-toggle]");
      const menu = wrap.querySelector("[data-directions-menu]");

      if (appleLink) {
        appleLink.href = coords
          ? `https://maps.apple.com/?q=${encodedQuery}&ll=${encodeURIComponent(coords)}`
          : `https://maps.apple.com/?q=${encodedQuery}`;
      }
      if (googleLink) {
        googleLink.href = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
      }
      if (wazeLink) {
        wazeLink.href = coords
          ? `https://waze.com/ul?ll=${encodeURIComponent(coords)}&navigate=yes`
          : `https://waze.com/ul?q=${encodedQuery}&navigate=yes`;
      }

      if (toggleBtn && menu) {
        toggleBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          const willOpen = menu.hidden;
          closeAllDirectionMenus(wrap);
          menu.hidden = !willOpen;
          toggleBtn.setAttribute("aria-expanded", String(willOpen));
          const card = wrap.closest(".card--explore");
          if (card) {
            card.classList.toggle("is-menu-open", willOpen);
          }
        });
      }

      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          const onCopied = () => {
            const original = copyBtn.textContent;
            copyBtn.textContent = "Address Copied \u2713";
            setTimeout(() => {
              copyBtn.textContent = original;
            }, 1800);
          };

          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(query).then(onCopied).catch(() => {});
          } else {
            const temp = document.createElement("textarea");
            temp.value = query;
            document.body.appendChild(temp);
            temp.select();
            try {
              document.execCommand("copy");
              onCopied();
            } catch (_) {
              // Ignore copy failure on restricted contexts
            }
            document.body.removeChild(temp);
          }
        });
      }
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-directions]")) {
        closeAllDirectionMenus();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAllDirectionMenus();
      }
    });
  }
})();
