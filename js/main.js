/* ==========================================================================
   Medisky Group - Main Interactive Script
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Sticky Header Scroll State */
  const header = document.getElementById('mgHeader');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2. Mobile Navigation Drawer & Dropdowns */
  const menuToggle = document.getElementById('mgMenuToggle');
  const mainNav = document.getElementById('mgMainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  const dropdownItems = document.querySelectorAll('.mg-nav-item[data-has-dropdown]');
  dropdownItems.forEach((item) => {
    const trigger = item.querySelector('.mg-nav-link');
    if (!trigger) return;

    trigger.addEventListener('click', (e) => {
      if (window.innerWidth <= 960) {
        e.preventDefault();
        const isOpen = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      }
    });
  });

  // Close mobile nav on anchor click
  if (mainNav) {
    mainNav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 960 && !link.closest('[data-has-dropdown]')?.querySelector('.mg-nav-link')?.isSameNode(link)) {
          mainNav.classList.remove('is-open');
          if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* 3. Reusable Responsive Carousel Helper */
  function createCarousel({ rootId, trackId, prevId, nextId, dotsId, controlsId }) {
    const root = document.getElementById(rootId);
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const dotsWrap = document.getElementById(dotsId);
    const controlsWrap = controlsId ? document.getElementById(controlsId) : null;

    if (!root || !track || !prevBtn || !nextBtn || !dotsWrap) return null;

    let currentIndex = 0;
    let touchStartX = 0;

    const getVisibleSlides = () =>
      Array.from(track.children).filter((el) => !el.classList.contains('is-hidden'));

    const getVisibleCount = () => {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 960) return 2;
      return 3;
    };

    const getMaxIndex = () => Math.max(0, getVisibleSlides().length - getVisibleCount());

    const renderDots = () => {
      const maxIdx = getMaxIndex();
      dotsWrap.innerHTML = '';
      dotsWrap.classList.toggle('is-hidden', maxIdx === 0);
      if (controlsWrap) controlsWrap.classList.toggle('is-hidden', maxIdx === 0);
      if (maxIdx === 0) return;

      for (let i = 0; i <= maxIdx; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'mg-carousel-dot' + (i === currentIndex ? ' is-active' : '');
        dot.setAttribute('aria-label', `Show slide group ${i + 1}`);
        dot.setAttribute('aria-selected', String(i === currentIndex));
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      }
    };

    const update = () => {
      const activeSlides = getVisibleSlides();
      const maxIdx = getMaxIndex();
      currentIndex = Math.min(Math.max(currentIndex, 0), maxIdx);

      if (activeSlides.length === 0) {
        track.style.transform = 'translateX(0px)';
        return;
      }

      const slideWidth = activeSlides[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap || '24') || 24;
      track.style.transform = `translateX(-${currentIndex * (slideWidth + gap)}px)`;

      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex >= maxIdx;

      dotsWrap.querySelectorAll('.mg-carousel-dot').forEach((dot, idx) => {
        const active = idx === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    };

    const goTo = (index) => {
      currentIndex = index;
      update();
    };

    prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
    nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
      if (e.key === 'ArrowRight') goTo(currentIndex + 1);
    });

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        goTo(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        renderDots();
        update();
      }, 120);
    });

    renderDots();
    update();

    return {
      refresh: (resetIndex = true) => {
        if (resetIndex) currentIndex = 0;
        renderDots();
        update();
      }
    };
  }

  /* 4. Brand Portfolio Sector Filtering + Carousel */
  const brandsCarousel = createCarousel({
    rootId: 'mgBrandsCarousel',
    trackId: 'mgBrandsTrack',
    prevId: 'mgBrandsPrev',
    nextId: 'mgBrandsNext',
    dotsId: 'mgBrandsDots',
    controlsId: 'mgBrandsControls'
  });

  const filterButtons = document.querySelectorAll('.mg-filter-btn');
  const brandCards = document.querySelectorAll('.mg-brand-card');

  function applyBrandFilter(sector) {
    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === sector;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    brandCards.forEach((card) => {
      const categories = (card.dataset.sector || '').split(' ');
      const match = sector === 'all' || categories.includes(sector);
      card.classList.toggle('is-hidden', !match);
    });

    if (brandsCarousel) brandsCarousel.refresh(true);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyBrandFilter(btn.dataset.filter || 'all');
    });
  });

  // Allow Business Vertical "Explore More" links to filter Brands directly
  document.querySelectorAll('[data-brand-filter]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetSector = link.dataset.brandFilter;
      if (targetSector) {
        applyBrandFilter(targetSector);
      }
    });
  });

  /* 4. Animated Statistics Counters */
  const statNumbers = document.querySelectorAll('.mg-stat-value[data-target]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    if (Number.isNaN(target)) return;

    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString('en-IN');
      return;
    }

    const duration = 1600;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current.toLocaleString('en-IN');
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if (statNumbers.length > 0 && 'IntersectionObserver' in window) {
    const statObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    statNumbers.forEach((el) => statObserver.observe(el));
  } else {
    statNumbers.forEach((el) => {
      el.textContent = parseInt(el.dataset.target || '0', 10).toLocaleString('en-IN');
    });
  }

  /* 5. FAQ Accordion */
  const faqItems = document.querySelectorAll('.mg-faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.mg-faq-trigger');
    const panel = item.querySelector('.mg-faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.mg-faq-trigger');
        const otherPanel = other.querySelector('.mg-faq-panel');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* 6. Contact Enquiry Form Validation */
  const contactForm = document.getElementById('mgContactForm');
  const contactStatus = document.getElementById('mgContactStatus');

  if (contactForm && contactStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const nameInput = contactForm.querySelector('#mgName');
      const emailInput = contactForm.querySelector('#mgEmail');
      const messageInput = contactForm.querySelector('#mgMessage');

      const setError = (input, msg) => {
        const errEl = input.parentElement.querySelector('.mg-field-error');
        if (errEl) errEl.textContent = msg;
        if (msg) isValid = false;
      };

      setError(nameInput, nameInput.value.trim().length >= 2 ? '' : 'Please enter your full name.');

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      setError(emailInput, emailRegex.test(emailInput.value.trim()) ? '' : 'Please enter a valid email address.');

      setError(messageInput, messageInput.value.trim().length >= 10 ? '' : 'Please enter a message (at least 10 characters).');

      if (!isValid) {
        contactStatus.className = 'mg-form-status is-error';
        contactStatus.textContent = 'Please check the highlighted fields and try again.';
        return;
      }

      contactStatus.className = 'mg-form-status is-success';
      contactStatus.textContent = 'Thank you for contacting Medisky Group. Our team will respond shortly—or reach us directly at +91 9830766991.';
      contactForm.reset();
    });
  }

  /* 7. Newsletter Subscription Form */
  const newsletterForm = document.getElementById('mgNewsletterForm');
  const newsletterStatus = document.getElementById('mgNewsletterStatus');

  if (newsletterForm && newsletterStatus) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailInput || !emailRegex.test(emailInput.value.trim())) {
        newsletterStatus.className = 'mg-form-status is-error';
        newsletterStatus.textContent = 'Please enter a valid email address.';
        return;
      }

      newsletterStatus.className = 'mg-form-status is-success';
      newsletterStatus.textContent = 'You have been successfully subscribed!';
      newsletterForm.reset();
    });
  }

  /* 8. Core Leadership Team Carousel */
  createCarousel({
    rootId: 'mgCoreCarousel',
    trackId: 'mgCoreTrack',
    prevId: 'mgCorePrev',
    nextId: 'mgCoreNext',
    dotsId: 'mgCoreDots'
  });

  /* 9. Minimal Scroll Reveal */
  const revealEls = document.querySelectorAll('.mg-reveal');
  if (revealEls.length > 0 && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
