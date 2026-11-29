/**
 * DIGITAL FINANCE HUB - Daily Offers & Spotlight Modal System
 * Validates active flags & date ranges in configured timezone, supports
 * once-per-day display & "Don't show again today", Escape/backdrop close,
 * body scroll lock, and permanent Offer Share IDs.
 */
const DFH_OFFERS = (() => {
  let activeModalBackdrop = null;
  let previousFocusEl = null;

  function getTodayKeyInTimezone(tz = APP_CONFIG.offers.timezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      return formatter.format(new Date()); // YYYY-MM-DD
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function isOfferCurrentlyActive(offer, todayStr = getTodayKeyInTimezone()) {
    if (!offer || offer.active === false) return false;
    if (offer.startDate && todayStr < String(offer.startDate).slice(0, 10)) return false;
    if (offer.endDate && todayStr > String(offer.endDate).slice(0, 10)) return false;
    return true;
  }

  function getActiveOffers() {
    const today = getTodayKeyInTimezone();
    const list = (DFH_DATA.getState().offers || []).filter((o) => isOfferCurrentlyActive(o, today));
    return list.sort((a, b) => (a.featured === b.featured ? 0 : a.featured ? -1 : 1));
  }

  function wasDismissedToday(offerId) {
    const today = getTodayKeyInTimezone();
    try {
      return localStorage.getItem(`${APP_CONFIG.offers.dismissedTodayKeyPrefix}${today}_${offerId}`) === '1';
    } catch (_) {
      return false;
    }
  }

  function wasShownToday(offerId) {
    const today = getTodayKeyInTimezone();
    try {
      return localStorage.getItem(`${APP_CONFIG.offers.oncePerDayKeyPrefix}${today}_${offerId}`) === '1';
    } catch (_) {
      return false;
    }
  }

  function markShownToday(offerId) {
    const today = getTodayKeyInTimezone();
    try {
      localStorage.setItem(`${APP_CONFIG.offers.oncePerDayKeyPrefix}${today}_${offerId}`, '1');
    } catch (_) {}
  }

  function dismissForToday(offerId) {
    const today = getTodayKeyInTimezone();
    try {
      localStorage.setItem(`${APP_CONFIG.offers.dismissedTodayKeyPrefix}${today}_${offerId}`, '1');
    } catch (_) {}
  }

  function closeModal() {
    if (!activeModalBackdrop) return;
    activeModalBackdrop.remove();
    activeModalBackdrop = null;
    DFH_UI.unlockBodyScroll();
    document.removeEventListener('keydown', handleKeyDown);
    if (previousFocusEl && typeof previousFocusEl.focus === 'function') {
      previousFocusEl.focus();
    }
    previousFocusEl = null;
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    }
  }

  function openOfferModal(offer, handlers = {}) {
    if (!offer) return;
    closeModal();
    previousFocusEl = document.activeElement;
    markShownToday(offer.id);

    const dontShowCheckbox = DFH_UI.el('input', {
      type: 'checkbox',
      id: 'dfh-dont-show-offer-today'
    });

    const closeBtn = DFH_UI.el('button', {
      type: 'button',
      className: 'dfh-modal-close',
      'aria-label': 'Close spotlight modal'
    }, '×');

    const handleCloseAction = () => {
      if (dontShowCheckbox.checked) {
        dismissForToday(offer.id);
      }
      closeModal();
    };

    closeBtn.addEventListener('click', handleCloseAction);

    const shareBtn = DFH_UI.el('button', {
      type: 'button',
      className: 'dfh-btn dfh-btn-ghost dfh-btn-sm'
    }, [
      DFH_UI.icon('share-2', 15),
      DFH_UI.el('span', {}, 'Share Offer')
    ]);
    shareBtn.addEventListener('click', () => {
      if (handlers.onShare) {
        handlers.onShare({
          id: offer.id,
          contentType: 'offer',
          title: offer.title,
          channel: navigator.share ? 'native' : 'copy'
        });
      }
    });

    const isInternalHash = String(offer.link || '').startsWith('#/');
    const ctaEl = isInternalHash
      ? DFH_UI.el('a', {
          href: offer.link,
          className: 'dfh-btn dfh-btn-primary'
        }, offer.ctaLabel)
      : DFH_UI.el('a', {
          href: DFH_DATA.sanitizeExternalUrl(offer.link),
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'dfh-btn dfh-btn-primary'
        }, offer.ctaLabel);

    ctaEl.addEventListener('click', () => {
      if (dontShowCheckbox.checked) dismissForToday(offer.id);
      closeModal();
    });

    const img = DFH_UI.el('img', {
      src: DFH_DATA.isSafeUrl(offer.image) ? offer.image : APP_CONFIG.seo.defaultImage,
      alt: offer.title,
      className: 'dfh-modal-img'
    });
    img.addEventListener('error', () => {
      img.src = APP_CONFIG.seo.defaultImage;
    });

    const modalCard = DFH_UI.el('div', {
      className: 'dfh-modal-card',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'dfh-offer-modal-title'
    }, [
      DFH_UI.el('div', { className: 'dfh-modal-top' }, [
        DFH_UI.el('div', { className: 'dfh-card-badges' }, [
          offer.featured ? DFH_UI.el('span', { className: 'dfh-badge dfh-badge-emerald' }, 'Featured Spotlight') : null,
          DFH_UI.el('span', { className: 'dfh-badge dfh-badge-cat' }, offer.category)
        ].filter(Boolean)),
        closeBtn
      ]),
      img,
      DFH_UI.el('h2', { id: 'dfh-offer-modal-title', className: 'dfh-h2 dfh-mt-md' }, offer.title),
      DFH_UI.el('p', { className: 'dfh-mt-xs dfh-text-secondary' }, offer.description),
      DFH_UI.el('p', { className: 'dfh-mt-xs dfh-text-xs dfh-text-secondary' }, `Valid through: ${offer.endDate} • ID: ${offer.id} • ${offer.disclosure}`),
      DFH_UI.el('div', { className: 'dfh-modal-footer dfh-mt-md' }, [
        DFH_UI.el('label', { className: 'dfh-checkbox-label', htmlFor: 'dfh-dont-show-offer-today' }, [
          dontShowCheckbox,
          DFH_UI.el('span', {}, "Don't show again today")
        ]),
        DFH_UI.el('div', { className: 'dfh-row-gap' }, [shareBtn, ctaEl])
      ])
    ]);

    const backdrop = DFH_UI.el('div', { className: 'dfh-modal-backdrop' }, [modalCard]);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        handleCloseAction();
      }
    });

    document.body.appendChild(backdrop);
    activeModalBackdrop = backdrop;
    DFH_UI.lockBodyScroll();
    document.addEventListener('keydown', handleKeyDown);
    closeBtn.focus();
  }

  function scheduleDailyOfferIfEligible(handlers = {}) {
    if (!APP_CONFIG.offers.enabled) return;
    const active = getActiveOffers();
    const candidate = active.find((o) => !wasShownToday(o.id) && !wasDismissedToday(o.id));
    if (!candidate) return;

    window.setTimeout(() => {
      // Only pop up on home/explore if no modal is currently open
      if (!activeModalBackdrop) {
        openOfferModal(candidate, handlers);
      }
    }, APP_CONFIG.offers.autoOpenDelayMs || 1400);
  }

  function renderOfferCard(offer, handlers = {}) {
    const active = isOfferCurrentlyActive(offer);
    const img = DFH_UI.el('img', {
      src: DFH_DATA.isSafeUrl(offer.image) ? offer.image : APP_CONFIG.seo.defaultImage,
      alt: offer.title,
      className: 'dfh-card-img',
      loading: 'lazy'
    });
    img.addEventListener('error', () => {
      img.src = APP_CONFIG.seo.defaultImage;
    });

    const shareBtn = DFH_UI.el('button', {
      type: 'button',
      className: 'dfh-btn dfh-btn-ghost dfh-btn-sm'
    }, [
      DFH_UI.icon('share-2', 15),
      DFH_UI.el('span', {}, 'Share')
    ]);
    shareBtn.addEventListener('click', () => {
      if (handlers.onShare) {
        handlers.onShare({
          id: offer.id,
          contentType: 'offer',
          title: offer.title,
          channel: navigator.share ? 'native' : 'copy'
        });
      }
    });

    const previewBtn = DFH_UI.el('button', {
      type: 'button',
      className: 'dfh-btn dfh-btn-primary dfh-btn-sm'
    }, 'Open Spotlight');
    previewBtn.addEventListener('click', () => openOfferModal(offer, handlers));

    return DFH_UI.el('article', { className: 'dfh-card dfh-offer-card' }, [
      DFH_UI.el('div', { className: 'dfh-card-media' }, [img]),
      DFH_UI.el('div', { className: 'dfh-card-body' }, [
        DFH_UI.el('div', { className: 'dfh-card-badges' }, [
          DFH_UI.el('span', { className: 'dfh-badge dfh-badge-cat' }, offer.category),
          DFH_UI.el('span', { className: `dfh-badge ${active ? 'dfh-badge-emerald' : 'dfh-badge-neutral'}` }, active ? 'Active' : 'Scheduled/Expired')
        ]),
        DFH_UI.el('h3', { className: 'dfh-card-title' }, offer.title),
        DFH_UI.el('p', { className: 'dfh-card-desc' }, offer.description),
        DFH_UI.el('p', { className: 'dfh-card-meta' }, `Window: ${offer.startDate} to ${offer.endDate} • ID: ${offer.id}`),
        DFH_UI.el('div', { className: 'dfh-card-actions' }, [previewBtn, shareBtn])
      ])
    ]);
  }

  return {
    getTodayKeyInTimezone,
    isOfferCurrentlyActive,
    getActiveOffers,
    openOfferModal,
    closeModal,
    scheduleDailyOfferIfEligible,
    renderOfferCard
  };
})();

