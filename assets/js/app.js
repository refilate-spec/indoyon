/**
 * DIGITAL FINANCE HUB - Main Application Controller
 * Coordinates header, mobile drawer, hero, product discovery, product detail,
 * articles CMS, comparison view, unified search, category view, share resolution,
 * daily offer modal, and footer.
 */
const DFH_APP = (() => {
  const state = {
    productQuery: '',
    productCategory: 'all',
    productFeaturedOnly: false,
    productSort: 'featured',
    articleQuery: '',
    articleCategory: 'all',
    articleFilterMode: 'all',
    articlePage: 1,
    articlesPerPage: 6,
    mobileDrawerOpen: false
  };

  let mobileDrawerBackdrop = null;
  let searchDebounceTimer = null;

  function handleShareAction(payload) {
    DFH_SHARE.triggerShare({
      id: payload.id,
      contentType: payload.contentType,
      title: payload.title,
      channel: payload.channel,
      onToast: (msg, type) => DFH_UI.showToast(msg, type)
    });
  }

  function handleCompareToggle(productId) {
    const res = DFH_COMPARISON.toggleProduct(productId);
    if (!res.ok) {
      DFH_UI.showToast(res.message, 'error');
      return;
    }
    const prod = DFH_DATA.getProductById(productId);
    DFH_UI.showToast(
      res.action === 'added'
        ? `Added "${prod ? prod.name : productId}" to comparison (${res.ids.length}/${APP_CONFIG.comparison.maxItems}).`
        : `Removed "${prod ? prod.name : productId}" from comparison.`,
      'success'
    );
    updateCompareCounterBadge();
    refreshActiveView();
  }

  function updateCompareCounterBadge() {
    const count = DFH_COMPARISON.getIds().length;
    document.querySelectorAll('[data-compare-count]').forEach((badge) => {
      badge.textContent = String(count);
    });
  }

  function closeMobileDrawer() {
    state.mobileDrawerOpen = false;
    if (mobileDrawerBackdrop) {
      mobileDrawerBackdrop.remove();
      mobileDrawerBackdrop = null;
    }
    DFH_UI.unlockBodyScroll();
    document.removeEventListener('keydown', onDrawerKeydown);
    const burger = document.getElementById('dfh-burger-btn');
    if (burger) burger.focus();
  }

  function onDrawerKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMobileDrawer();
    }
  }

  function openMobileDrawer() {
    closeMobileDrawer();
    state.mobileDrawerOpen = true;

    const navLinks = APP_CONFIG.navigation.map((item) => {
      const link = DFH_UI.el('a', {
        href: item.route,
        className: 'dfh-drawer-link'
      }, [
        DFH_UI.icon(item.icon, 18),
        DFH_UI.el('span', {}, item.label),
        item.id === 'nav-compare'
          ? DFH_UI.el('span', { className: 'dfh-pill-count', 'data-compare-count': '1' }, String(DFH_COMPARISON.getIds().length))
          : null
      ].filter(Boolean));
      link.addEventListener('click', () => closeMobileDrawer());
      return link;
    });

    const closeBtn = DFH_UI.el('button', {
      type: 'button',
      className: 'dfh-modal-close',
      'aria-label': 'Close navigation menu'
    }, '×');
    closeBtn.addEventListener('click', () => closeMobileDrawer());

    const drawerPanel = DFH_UI.el('aside', {
      className: 'dfh-drawer-panel',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Mobile Navigation'
    }, [
      DFH_UI.el('div', { className: 'dfh-drawer-head' }, [
        DFH_UI.el('span', { className: 'dfh-brand-name' }, APP_CONFIG.brand.name),
        closeBtn
      ]),
      DFH_UI.el('nav', { className: 'dfh-drawer-nav' }, navLinks),
      DFH_UI.el('div', { className: 'dfh-drawer-footer' }, [
        DFH_SOCIAL.renderSocialLinks(false)
      ])
    ]);

    const backdrop = DFH_UI.el('div', { className: 'dfh-drawer-backdrop' }, [drawerPanel]);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeMobileDrawer();
    });

    document.body.appendChild(backdrop);
    mobileDrawerBackdrop = backdrop;
    DFH_UI.lockBodyScroll();
    document.addEventListener('keydown', onDrawerKeydown);
    closeBtn.focus();
  }

  function renderHeader() {
    const header = document.getElementById('dfh-site-header');
    if (!header) return;
    header.textContent = '';

    const brandLink = DFH_UI.el('a', { href: '#/', className: 'dfh-brand-link' }, [
      DFH_UI.el('span', { className: 'dfh-brand-mark' }, APP_CONFIG.brand.shortName),
      DFH_UI.el('span', { className: 'dfh-brand-text' }, APP_CONFIG.brand.name)
    ]);

    const desktopNav = DFH_UI.el('nav', { className: 'dfh-desktop-nav', 'aria-label': 'Primary Navigation' },
      APP_CONFIG.navigation.map((item) =>
        DFH_UI.el('a', { href: item.route, className: 'dfh-nav-link', 'data-route-id': item.id }, [
          DFH_UI.el('span', {}, item.label),
          item.id === 'nav-compare'
            ? DFH_UI.el('span', { className: 'dfh-pill-count', 'data-compare-count': '1' }, String(DFH_COMPARISON.getIds().length))
            : null
        ].filter(Boolean))
      )
    );

    const searchBtn = DFH_UI.el('a', {
      href: '#/search',
      className: 'dfh-icon-btn',
      'aria-label': 'Unified Search',
      title: 'Search Products & Guides'
    }, [DFH_UI.icon('search', 18)]);

    const burgerBtn = DFH_UI.el('button', {
      type: 'button',
      id: 'dfh-burger-btn',
      className: 'dfh-burger-btn',
      'aria-label': 'Open menu',
      onClick: openMobileDrawer
    }, [DFH_UI.icon('menu', 22)]);

    const rightBox = DFH_UI.el('div', { className: 'dfh-header-right' }, [
      DFH_UI.el('div', { className: 'dfh-header-social-desktop' }, [DFH_SOCIAL.renderSocialLinks(true)]),
      searchBtn,
      burgerBtn
    ]);

    header.appendChild(
      DFH_UI.el('div', { className: 'dfh-container dfh-header-inner' }, [
        brandLink,
        desktopNav,
        rightBox
      ])
    );
  }

  function renderFooter() {
    const footer = document.getElementById('dfh-site-footer');
    if (!footer) return;
    footer.textContent = '';

    const currentYear = Math.max(APP_CONFIG.brand.startYear || 2026, new Date().getFullYear());
    const yearLabel = currentYear > APP_CONFIG.brand.startYear
      ? `${APP_CONFIG.brand.startYear}–${currentYear}`
      : `${currentYear}`;

    const prodCatLinks = APP_CONFIG.productCategories
      .filter((c) => c.slug !== 'all')
      .map((c) => DFH_UI.el('li', {}, [
        DFH_UI.el('a', { href: `#/explore?category=${encodeURIComponent(c.slug)}` }, c.label)
      ]));

    const artCatLinks = APP_CONFIG.articleCategories
      .filter((c) => c.slug !== 'all')
      .map((c) => DFH_UI.el('li', {}, [
        DFH_UI.el('a', { href: `#/articles?category=${encodeURIComponent(c.slug)}` }, c.label)
      ]));

    const legalLinks = APP_CONFIG.footerLinks.legal.map((l) =>
      DFH_UI.el('li', {}, [DFH_UI.el('a', { href: l.route }, l.label)])
    );

    const quickNavLinks = APP_CONFIG.navigation.map((n) =>
      DFH_UI.el('li', {}, [DFH_UI.el('a', { href: n.route }, n.label)])
    );

    const grid = DFH_UI.el('div', { className: 'dfh-container dfh-footer-grid' }, [
      DFH_UI.el('div', { className: 'dfh-footer-col' }, [
        DFH_UI.el('div', { className: 'dfh-brand-link dfh-mb-sm' }, [
          DFH_UI.el('span', { className: 'dfh-brand-mark' }, APP_CONFIG.brand.shortName),
          DFH_UI.el('span', { className: 'dfh-brand-text-light' }, APP_CONFIG.brand.name)
        ]),
        DFH_UI.el('p', { className: 'dfh-footer-desc' }, APP_CONFIG.brand.description),
        DFH_UI.el('p', { className: 'dfh-footer-contact dfh-mt-sm' }, `Contact: ${APP_CONFIG.brand.contactEmail}`),
        DFH_UI.el('div', { className: 'dfh-mt-md' }, [DFH_SOCIAL.renderSocialLinks(false)])
      ]),
      DFH_UI.el('div', { className: 'dfh-footer-col' }, [
        DFH_UI.el('h3', { className: 'dfh-footer-heading' }, 'Quick Navigation'),
        DFH_UI.el('ul', { className: 'dfh-footer-list' }, quickNavLinks)
      ]),
      DFH_UI.el('div', { className: 'dfh-footer-col' }, [
        DFH_UI.el('h3', { className: 'dfh-footer-heading' }, 'Product Categories'),
        DFH_UI.el('ul', { className: 'dfh-footer-list' }, prodCatLinks),
        DFH_UI.el('h3', { className: 'dfh-footer-heading dfh-mt-md' }, 'Article Categories'),
        DFH_UI.el('ul', { className: 'dfh-footer-list' }, artCatLinks)
      ]),
      DFH_UI.el('div', { className: 'dfh-footer-col' }, [
        DFH_UI.el('h3', { className: 'dfh-footer-heading' }, 'Policies & Disclosures'),
        DFH_UI.el('ul', { className: 'dfh-footer-list' }, legalLinks)
      ])
    ]);

    const bottomBar = DFH_UI.el('div', { className: 'dfh-footer-bottom' }, [
      DFH_UI.el('div', { className: 'dfh-container dfh-footer-bottom-inner' }, [
        DFH_UI.el('p', {}, `© ${yearLabel} ${APP_CONFIG.brand.copyrightHolder}. All rights reserved.`),
        DFH_UI.el('p', { className: 'dfh-text-xs' }, 'Informational platform only — not a bank, NBFC, or financial advisor.')
      ])
    ]);

    footer.appendChild(grid);
    footer.appendChild(bottomBar);
  }

  function renderHeroSection() {
    const searchInput = DFH_UI.el('input', {
      type: 'search',
      className: 'dfh-hero-search-input',
      placeholder: 'Search UPI apps, zero-balance accounts, credit cards, CIBIL, digital gold...',
      'aria-label': 'Search financial products and guides',
      value: state.productQuery
    });

    const searchForm = DFH_UI.el('form', { className: 'dfh-hero-search-box' }, [
      DFH_UI.icon('search', 18),
      searchInput,
      DFH_UI.el('button', { type: 'submit', className: 'dfh-btn dfh-btn-emerald dfh-btn-sm' }, 'Search')
    ]);

    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = searchInput.value.trim();
      if (val) {
        DFH_ROUTER.navigate(`#/search?q=${encodeURIComponent(val)}`);
      } else {
        DFH_ROUTER.navigate('#/explore');
      }
    });

    searchInput.addEventListener('input', () => {
      state.productQuery = searchInput.value;
      window.clearTimeout(searchDebounceTimer);
      searchDebounceTimer = window.setTimeout(() => {
        renderProductDiscoveryMount();
      }, 160);
    });

    const shortcutChips = APP_CONFIG.productCategories
      .filter((c) => c.slug !== 'all')
      .map((cat) => {
        const chip = DFH_UI.el('button', {
          type: 'button',
          className: `dfh-shortcut-chip ${state.productCategory === cat.slug ? 'is-active' : ''}`
        }, cat.label);
        chip.addEventListener('click', () => {
          state.productCategory = cat.slug;
          DFH_ROUTER.navigate(`#/explore?category=${encodeURIComponent(cat.slug)}`);
        });
        return chip;
      });

    const illustrationSvg = DFH_UI.el('div', { className: 'dfh-hero-visual', 'aria-hidden': 'true' }, [
      DFH_UI.el('div', { className: 'dfh-visual-card dfh-visual-primary' }, [
        DFH_UI.el('span', { className: 'dfh-visual-tag' }, 'Smart Banking Index'),
        DFH_UI.el('strong', { className: 'dfh-visual-metric' }, 'UPI • Savings • Credit'),
        DFH_UI.el('p', {}, 'Side-by-side fee transparency & official provider verification.')
      ]),
      DFH_UI.el('div', { className: 'dfh-visual-card dfh-visual-secondary' }, [
        DFH_UI.el('span', { className: 'dfh-visual-tag dfh-text-emerald' }, 'Permanent Share IDs'),
        DFH_UI.el('p', {}, 'Direct links to specific products, articles, offers & categories.')
      ])
    ]);

    return DFH_UI.el('section', { className: 'dfh-hero' }, [
      DFH_UI.el('div', { className: 'dfh-container dfh-hero-grid' }, [
        DFH_UI.el('div', { className: 'dfh-hero-copy' }, [
          DFH_UI.el('span', { className: 'dfh-hero-eyebrow' }, 'Digital Finance Discovery & Education'),
          DFH_UI.el('h1', { className: 'dfh-hero-title' }, 'Smarter Financial Choices. Simpler Banking.'),
          DFH_UI.el('p', { className: 'dfh-hero-desc' }, 'Explore digital banking services, payment solutions, credit products, financial guides, and smart savings options in one transparent destination.'),
          searchForm,
          DFH_UI.el('div', { className: 'dfh-hero-cta-row' }, [
            DFH_UI.el('a', { href: '#/explore', className: 'dfh-btn dfh-btn-primary' }, 'Explore Products'),
            DFH_UI.el('a', { href: '#/articles', className: 'dfh-btn dfh-btn-outline-light' }, 'Explore Articles')
          ]),
          DFH_UI.el('div', { className: 'dfh-trust-strip' }, [
            DFH_UI.el('span', { className: 'dfh-trust-item' }, [DFH_UI.icon('shield-check', 16), DFH_UI.el('span', {}, 'Digital-First Experience')]),
            DFH_UI.el('span', { className: 'dfh-trust-item' }, [DFH_UI.icon('check', 16), DFH_UI.el('span', {}, 'Transparent Product Information')]),
            DFH_UI.el('span', { className: 'dfh-trust-item' }, [DFH_UI.icon('external-link', 16), DFH_UI.el('span', {}, 'Official Provider Links')])
          ]),
          DFH_UI.el('div', { className: 'dfh-shortcuts-wrap' }, [
            DFH_UI.el('span', { className: 'dfh-shortcuts-label' }, 'Categories:'),
            DFH_UI.el('div', { className: 'dfh-shortcuts-list' }, shortcutChips)
          ])
        ]),
        illustrationSvg
      ])
    ]);
  }

  function renderProductDiscoveryMount(targetContainer = null) {
    const mount = targetContainer || document.getElementById('dfh-product-discovery-mount');
    if (!mount) return;
    mount.textContent = '';

    const allProducts = DFH_DATA.getState().products || [];
    const filtered = DFH_FILTERS.filterProducts(allProducts, {
      query: state.productQuery,
      category: state.productCategory,
      featuredOnly: state.productFeaturedOnly,
      activeOnly: true,
      sortBy: state.productSort
    });

    const catSelect = DFH_UI.el('select', {
      className: 'dfh-select',
      'aria-label': 'Filter by product category'
    }, APP_CONFIG.productCategories.map((c) =>
      DFH_UI.el('option', {
        value: c.slug,
        selected: state.productCategory === c.slug
      }, c.label)
    ));
    catSelect.addEventListener('change', () => {
      state.productCategory = catSelect.value;
      renderProductDiscoveryMount(mount);
    });

    const sortSelect = DFH_UI.el('select', {
      className: 'dfh-select',
      'aria-label': 'Sort products'
    }, [
      DFH_UI.el('option', { value: 'featured', selected: state.productSort === 'featured' }, 'Sort: Featured First'),
      DFH_UI.el('option', { value: 'name-asc', selected: state.productSort === 'name-asc' }, 'Name: A to Z'),
      DFH_UI.el('option', { value: 'name-desc', selected: state.productSort === 'name-desc' }, 'Name: Z to A'),
      DFH_UI.el('option', { value: 'provider-asc', selected: state.productSort === 'provider-asc' }, 'Provider: A to Z'),
      DFH_UI.el('option', { value: 'newest', selected: state.productSort === 'newest' }, 'Recently Updated')
    ]);
    sortSelect.addEventListener('change', () => {
      state.productSort = sortSelect.value;
      renderProductDiscoveryMount(mount);
    });

    const searchBox = DFH_UI.el('input', {
      type: 'search',
      className: 'dfh-input',
      placeholder: 'Filter by name, provider, UPI, zero balance, credit...',
      'aria-label': 'Filter products by keyword',
      value: state.productQuery
    });
    searchBox.addEventListener('input', () => {
      state.productQuery = searchBox.value;
      window.clearTimeout(searchDebounceTimer);
      searchDebounceTimer = window.setTimeout(() => {
        renderProductDiscoveryMount(mount);
      }, 150);
    });

    const featuredCheck = DFH_UI.el('input', {
      type: 'checkbox',
      id: 'dfh-filter-featured-only',
      checked: state.productFeaturedOnly
    });
    featuredCheck.addEventListener('change', () => {
      state.productFeaturedOnly = featuredCheck.checked;
      renderProductDiscoveryMount(mount);
    });

    const resetBtn = DFH_UI.el('button', {
      type: 'button',
      className: 'dfh-btn dfh-btn-ghost dfh-btn-sm'
    }, 'Reset Filters');

    const resetAction = () => {
      state.productQuery = '';
      state.productCategory = 'all';
      state.productFeaturedOnly = false;
      state.productSort = 'featured';
      renderProductDiscoveryMount(mount);
    };
    resetBtn.addEventListener('click', resetAction);

    const toolbar = DFH_UI.el('div', { className: 'dfh-filter-bar dfh-card dfh-pad-md' }, [
      DFH_UI.el('div', { className: 'dfh-filter-controls' }, [
        searchBox,
        catSelect,
        sortSelect,
        DFH_UI.el('label', { className: 'dfh-checkbox-label', htmlFor: 'dfh-filter-featured-only' }, [
          featuredCheck,
          DFH_UI.el('span', {}, 'Featured Only')
        ]),
        resetBtn
      ]),
      DFH_UI.el('div', { className: 'dfh-filter-meta' }, [
        DFH_UI.el('span', { className: 'dfh-result-count' }, `Showing ${filtered.length} of ${allProducts.length} products`)
      ])
    ]);

    const grid = DFH_UI.el('div', { className: 'dfh-grid-3 dfh-mt-md' });
    if (filtered.length === 0) {
      grid.appendChild(DFH_PRODUCTS.renderProductEmptyState(resetAction));
    } else {
      filtered.forEach((prod) => {
        grid.appendChild(DFH_PRODUCTS.renderProductCard(prod, {
          showCompare: true,
          showShare: true,
          onCompareToggle: handleCompareToggle,
          onShare: handleShareAction
        }));
      });
    }

    mount.appendChild(toolbar);
    mount.appendChild(grid);
  }

  function renderArticlesMount(targetContainer, options = {}) {
    const { showHeader = true, compactLimit = 0 } = options;
    targetContainer.textContent = '';

    const allArticles = DFH_DATA.getState().articles || [];
    const filtered = DFH_FILTERS.filterArticles(allArticles, {
      query: state.articleQuery,
      category: state.articleCategory,
      filterMode: state.articleFilterMode
    });

    if (showHeader) {
      const catSelect = DFH_UI.el('select', { className: 'dfh-select', 'aria-label': 'Filter articles by topic' },
        APP_CONFIG.articleCategories.map((c) =>
          DFH_UI.el('option', { value: c.slug, selected: state.articleCategory === c.slug }, c.label)
        )
      );
      catSelect.addEventListener('change', () => {
        state.articleCategory = catSelect.value;
        state.articlePage = 1;
        renderArticlesMount(targetContainer, options);
      });

      const modeSelect = DFH_UI.el('select', { className: 'dfh-select', 'aria-label': 'Article highlight filter' }, [
        DFH_UI.el('option', { value: 'all', selected: state.articleFilterMode === 'all' }, 'All Guides'),
        DFH_UI.el('option', { value: 'featured', selected: state.articleFilterMode === 'featured' }, 'Featured Guides'),
        DFH_UI.el('option', { value: 'trending', selected: state.articleFilterMode === 'trending' }, 'Trending Guides')
      ]);
      modeSelect.addEventListener('change', () => {
        state.articleFilterMode = modeSelect.value;
        state.articlePage = 1;
        renderArticlesMount(targetContainer, options);
      });

      const artSearch = DFH_UI.el('input', {
        type: 'search',
        className: 'dfh-input',
        placeholder: 'Search guides (UPI safety, CIBIL, zero balance, digital gold)...',
        'aria-label': 'Search financial articles',
        value: state.articleQuery
      });
      artSearch.addEventListener('input', () => {
        state.articleQuery = artSearch.value;
        state.articlePage = 1;
        window.clearTimeout(searchDebounceTimer);
        searchDebounceTimer = window.setTimeout(() => {
          renderArticlesMount(targetContainer, options);
        }, 150);
      });

      targetContainer.appendChild(
        DFH_UI.el('div', { className: 'dfh-filter-bar dfh-card dfh-pad-md' }, [
          DFH_UI.el('div', { className: 'dfh-filter-controls' }, [artSearch, catSelect, modeSelect]),
          DFH_UI.el('span', { className: 'dfh-result-count' }, `${filtered.length} guide(s) found`)
        ])
      );
    }

    const totalItems = compactLimit > 0 ? filtered.slice(0, compactLimit) : filtered;
    const totalPages = Math.max(1, Math.ceil(totalItems.length / state.articlesPerPage));
    if (state.articlePage > totalPages) state.articlePage = 1;

    const pageItems = compactLimit > 0
      ? totalItems
      : totalItems.slice((state.articlePage - 1) * state.articlesPerPage, state.articlePage * state.articlesPerPage);

    const grid = DFH_UI.el('div', { className: 'dfh-grid-3 dfh-mt-md' });
    if (pageItems.length === 0) {
      grid.appendChild(DFH_UI.el('div', { className: 'dfh-empty-state' }, [
        DFH_UI.el('h3', {}, 'No Guides Match Your Filter'),
        DFH_UI.el('p', {}, 'Try another keyword or topic filter.')
      ]));
    } else {
      pageItems.forEach((art) => {
        grid.appendChild(DFH_ARTICLES.renderArticleCard(art, { onShare: handleShareAction }));
      });
    }
    targetContainer.appendChild(grid);

    if (compactLimit === 0 && totalPages > 1) {
      const pagBar = DFH_UI.el('div', { className: 'dfh-pagination dfh-mt-lg' });
      for (let p = 1; p <= totalPages; p += 1) {
        const pBtn = DFH_UI.el('button', {
          type: 'button',
          className: `dfh-page-btn ${state.articlePage === p ? 'is-active' : ''}`,
          'aria-current': state.articlePage === p ? 'page' : null
        }, String(p));
        pBtn.addEventListener('click', () => {
          state.articlePage = p;
          renderArticlesMount(targetContainer, options);
        });
        pagBar.appendChild(pBtn);
      }
      targetContainer.appendChild(pagBar);
    }
  }

  function renderCompareView(queryIdsCsv = '') {
    if (queryIdsCsv) {
      DFH_COMPARISON.setFromUrlIds(queryIdsCsv);
    }
    const compared = DFH_COMPARISON.getProducts();
    const allProducts = (DFH_DATA.getState().products || []).filter((p) => p.active !== false);

    const section = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
      DFH_UI.renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Compare Products', href: null }]),
      DFH_UI.el('div', { className: 'dfh-section-head-row' }, [
        DFH_UI.el('div', {}, [
          DFH_UI.el('h1', { className: 'dfh-h1' }, 'Compare Financial Products'),
          DFH_UI.el('p', { className: 'dfh-lead dfh-mt-xs' }, `Select up to ${APP_CONFIG.comparison.maxItems} products side-by-side using transparent criteria.`)
        ]),
        DFH_UI.el('div', { className: 'dfh-row-gap' }, [
          compared.length > 0
            ? DFH_UI.el('button', {
                type: 'button',
                className: 'dfh-btn dfh-btn-outline dfh-btn-sm',
                onClick: async () => {
                  const shareUrl = DFH_COMPARISON.getShareComparisonUrl();
                  const ok = await DFH_SHARE.copyToClipboard(shareUrl);
                  DFH_UI.showToast(ok ? 'Comparison link copied!' : shareUrl, ok ? 'success' : 'info');
                }
              }, 'Copy Comparison Link')
            : null,
          compared.length > 0
            ? DFH_UI.el('button', {
                type: 'button',
                className: 'dfh-btn dfh-btn-ghost dfh-btn-sm',
                onClick: () => {
                  DFH_COMPARISON.clearAll();
                  updateCompareCounterBadge();
                  refreshActiveView();
                }
              }, 'Clear All')
            : null
        ].filter(Boolean))
      ])
    ]);

    // Quick selector to add products up to max 3
    const pickerSelect = DFH_UI.el('select', { className: 'dfh-select', 'aria-label': 'Add product to comparison' }, [
      DFH_UI.el('option', { value: '' }, '+ Add a product to compare...'),
      ...allProducts
        .filter((p) => !DFH_COMPARISON.isSelected(p.id))
        .map((p) => DFH_UI.el('option', { value: p.id }, `${p.name} (${p.category})`))
    ]);
    pickerSelect.addEventListener('change', () => {
      if (pickerSelect.value) {
        handleCompareToggle(pickerSelect.value);
      }
    });

    section.appendChild(
      DFH_UI.el('div', { className: 'dfh-card dfh-pad-md dfh-mt-md dfh-row-gap' }, [
        pickerSelect,
        DFH_UI.el('span', { className: 'dfh-text-xs dfh-text-secondary' }, `${compared.length} / ${APP_CONFIG.comparison.maxItems} selected`)
      ])
    );

    if (compared.length === 0) {
      section.appendChild(
        DFH_UI.el('div', { className: 'dfh-empty-state dfh-mt-lg' }, [
          DFH_UI.icon('scale', 36),
          DFH_UI.el('h2', { className: 'dfh-h3 dfh-mt-sm' }, 'No Products Selected for Comparison'),
          DFH_UI.el('p', { className: 'dfh-mt-xs' }, 'Choose up to 3 products from the selector above or from the product catalog.'),
          DFH_UI.el('a', { href: '#/explore', className: 'dfh-btn dfh-btn-primary dfh-mt-md' }, 'Browse Products')
        ])
      );
      return section;
    }

    const criteriaRows = [
      { label: 'Provider', getter: (p) => p.provider },
      { label: 'Category', getter: (p) => p.category },
      { label: 'Account / Product Type', getter: (p) => p.comparisonSpecs?.accountType || p.category },
      { label: 'Minimum Balance', getter: (p) => p.comparisonSpecs?.minBalance || 'Verify on official portal' },
      { label: 'Annual / Indicative Fee', getter: (p) => p.comparisonSpecs?.annualFee || 'Verify schedule' },
      { label: 'Key Highlight', getter: (p) => p.comparisonSpecs?.keyHighlight || p.tagline },
      { label: 'Onboarding Flow', getter: (p) => p.comparisonSpecs?.onboarding || 'Digital / Provider Flow' },
      { label: 'Terms Note', getter: (p) => p.termsSummary }
    ];

    const headerCells = [
      DFH_UI.el('th', {}, 'Comparison Criteria'),
      ...compared.map((p) =>
        DFH_UI.el('th', {}, [
          DFH_UI.el('div', { className: 'dfh-cmp-col-head' }, [
            DFH_UI.el('a', { href: `#/product/${encodeURIComponent(p.id)}`, className: 'dfh-font-semibold' }, p.name),
            DFH_UI.el('button', {
              type: 'button',
              className: 'dfh-btn dfh-btn-ghost dfh-btn-xs',
              onClick: () => {
                DFH_COMPARISON.removeProduct(p.id);
                updateCompareCounterBadge();
                refreshActiveView();
              }
            }, 'Remove')
          ])
        ])
      )
    ];

    const bodyRows = criteriaRows.map((row) =>
      DFH_UI.el('tr', {}, [
        DFH_UI.el('td', { className: 'dfh-font-semibold' }, row.label),
        ...compared.map((p) => DFH_UI.el('td', {}, String(row.getter(p) || '—')))
      ])
    );

    const actionRow = DFH_UI.el('tr', {}, [
      DFH_UI.el('td', { className: 'dfh-font-semibold' }, 'Official Portal'),
      ...compared.map((p) =>
        DFH_UI.el('td', {}, [
          DFH_UI.el('a', {
            href: DFH_SHARE.appendApprovedAffiliateParams(p.officialUrl, p),
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'dfh-btn dfh-btn-emerald dfh-btn-sm'
          }, 'Official Site')
        ])
      )
    ]);

    section.appendChild(
      DFH_UI.el('div', { className: 'dfh-card dfh-pad-md dfh-mt-lg dfh-table-wrap' }, [
        DFH_UI.el('table', { className: 'dfh-table dfh-compare-table' }, [
          DFH_UI.el('thead', {}, [DFH_UI.el('tr', {}, headerCells)]),
          DFH_UI.el('tbody', {}, [...bodyRows, actionRow])
        ])
      ])
    );

    return section;
  }

  function renderUnifiedSearchView(initialQuery = '') {
    const section = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
      DFH_UI.renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Search', href: null }]),
      DFH_UI.el('h1', { className: 'dfh-h1' }, 'Unified Financial Search'),
      DFH_UI.el('p', { className: 'dfh-lead dfh-mt-xs' }, 'Search across products, financial education guides, categories, and spotlight offers.')
    ]);

    const input = DFH_UI.el('input', {
      type: 'search',
      className: 'dfh-input',
      value: initialQuery,
      placeholder: 'Search UPI, Kotak 811, OneCard, CIBIL, Digital Gold...',
      'aria-label': 'Unified search query'
    });

    const resultsMount = DFH_UI.el('div', { className: 'dfh-mt-lg' });

    const runSearch = (qStr) => {
      const cleanQ = String(qStr || '').trim();
      resultsMount.textContent = '';
      if (!cleanQ) {
        resultsMount.appendChild(
          DFH_UI.el('div', { className: 'dfh-empty-state' }, [
            DFH_UI.el('h2', { className: 'dfh-h3' }, 'Enter a Keyword to Search'),
            DFH_UI.el('p', {}, 'Try searching for "UPI", "zero balance", "credit card", "CIBIL", or "gold".')
          ])
        );
        return;
      }

      const res = DFH_FILTERS.unifiedSearch(cleanQ, DFH_DATA.getState());
      resultsMount.appendChild(
        DFH_UI.el('p', { className: 'dfh-result-count dfh-mb-md' }, `Found ${res.totalCount} result(s) for "${res.query}"`)
      );

      if (res.totalCount === 0) {
        resultsMount.appendChild(
          DFH_UI.el('div', { className: 'dfh-empty-state' }, [
            DFH_UI.el('h2', { className: 'dfh-h3' }, 'No Matches Found'),
            DFH_UI.el('p', {}, 'Try broader terms such as "banking", "savings", or "payment".')
          ])
        );
        return;
      }

      if (res.products.length > 0) {
        const pGrid = DFH_UI.el('div', { className: 'dfh-grid-3 dfh-mb-lg' });
        res.products.forEach((p) => pGrid.appendChild(DFH_PRODUCTS.renderProductCard(p, {
          onCompareToggle: handleCompareToggle,
          onShare: handleShareAction
        })));
        resultsMount.appendChild(DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-sm' }, `Products (${res.products.length})`));
        resultsMount.appendChild(pGrid);
      }

      if (res.articles.length > 0) {
        const aGrid = DFH_UI.el('div', { className: 'dfh-grid-3 dfh-mb-lg' });
        res.articles.forEach((a) => aGrid.appendChild(DFH_ARTICLES.renderArticleCard(a, { onShare: handleShareAction })));
        resultsMount.appendChild(DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-sm' }, `Financial Guides (${res.articles.length})`));
        resultsMount.appendChild(aGrid);
      }

      if (res.categories.length > 0) {
        const cList = DFH_UI.el('div', { className: 'dfh-grid-2 dfh-mb-lg' });
        res.categories.forEach((c) => {
          cList.appendChild(DFH_UI.el('div', { className: 'dfh-card dfh-pad-md' }, [
            DFH_UI.el('h3', { className: 'dfh-h3' }, c.label),
            DFH_UI.el('p', { className: 'dfh-text-sm dfh-text-secondary dfh-mt-xs' }, c.description),
            DFH_UI.el('a', { href: `#/explore?category=${encodeURIComponent(c.slug)}`, className: 'dfh-btn dfh-btn-primary dfh-btn-sm dfh-mt-md' }, 'Open Category')
          ]));
        });
        resultsMount.appendChild(DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-sm' }, `Categories (${res.categories.length})`));
        resultsMount.appendChild(cList);
      }

      if (res.offers.length > 0) {
        const oGrid = DFH_UI.el('div', { className: 'dfh-grid-2' });
        res.offers.forEach((o) => oGrid.appendChild(DFH_OFFERS.renderOfferCard(o, { onShare: handleShareAction })));
        resultsMount.appendChild(DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-sm' }, `Spotlight Offers (${res.offers.length})`));
        resultsMount.appendChild(oGrid);
      }
    };

    const form = DFH_UI.el('form', { className: 'dfh-card dfh-pad-md dfh-mt-md dfh-row-gap' }, [
      input,
      DFH_UI.el('button', { type: 'submit', className: 'dfh-btn dfh-btn-primary' }, 'Search')
    ]);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const qVal = input.value.trim();
      DFH_ROUTER.navigate(qVal ? `#/search?q=${encodeURIComponent(qVal)}` : '#/search');
      runSearch(qVal);
    });

    section.appendChild(form);
    section.appendChild(resultsMount);
    runSearch(initialQuery);
    return section;
  }

  function renderCategoryView(slug) {
    const matchedProdCat = APP_CONFIG.productCategories.find((c) => c.slug === slug || c.shareId === slug);
    const matchedArtCat = (DFH_DATA.getState().articleCategories || []).find((c) => c.slug === slug || c.id === slug || `category-${c.slug}` === slug);

    const catTitle = matchedProdCat ? matchedProdCat.label : (matchedArtCat ? matchedArtCat.name : slug);
    const catDesc = matchedProdCat ? matchedProdCat.description : (matchedArtCat ? matchedArtCat.description : 'Category directory');
    const cleanSlug = matchedProdCat ? matchedProdCat.slug : (matchedArtCat ? matchedArtCat.slug : slug);
    const shareId = matchedProdCat?.shareId || matchedArtCat?.id || `category-${cleanSlug}`;

    const productsInCat = DFH_FILTERS.filterProducts(DFH_DATA.getState().products || [], { category: cleanSlug });
    const articlesInCat = DFH_FILTERS.filterArticles(DFH_DATA.getState().articles || [], { category: cleanSlug });

    const section = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
      DFH_UI.renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Categories', href: '#/explore' }, { label: catTitle, href: null }]),
      DFH_UI.el('h1', { className: 'dfh-h1' }, catTitle),
      DFH_UI.el('p', { className: 'dfh-lead dfh-mt-xs' }, catDesc),
      DFH_UI.renderShareBar({
        id: shareId,
        contentType: 'category',
        title: catTitle,
        shareUrl: DFH_SHARE.buildShareUrl(shareId),
        onShare: handleShareAction
      })
    ]);

    if (productsInCat.length > 0) {
      const pGrid = DFH_UI.el('div', { className: 'dfh-grid-3 dfh-mt-md' });
      productsInCat.forEach((p) => pGrid.appendChild(DFH_PRODUCTS.renderProductCard(p, {
        onCompareToggle: handleCompareToggle,
        onShare: handleShareAction
      })));
      section.appendChild(DFH_UI.el('h2', { className: 'dfh-h2 dfh-mt-lg' }, 'Products in This Category'));
      section.appendChild(pGrid);
    }

    if (articlesInCat.length > 0) {
      const aGrid = DFH_UI.el('div', { className: 'dfh-grid-3 dfh-mt-md' });
      articlesInCat.forEach((a) => aGrid.appendChild(DFH_ARTICLES.renderArticleCard(a, { onShare: handleShareAction })));
      section.appendChild(DFH_UI.el('h2', { className: 'dfh-h2 dfh-mt-lg' }, 'Educational Guides'));
      section.appendChild(aGrid);
    }

    if (productsInCat.length === 0 && articlesInCat.length === 0) {
      section.appendChild(DFH_UI.el('div', { className: 'dfh-empty-state dfh-mt-lg' }, [
        DFH_UI.el('h2', { className: 'dfh-h3' }, 'Category View'),
        DFH_UI.el('p', {}, 'Explore all products or financial guides from the catalog.'),
        DFH_UI.el('a', { href: '#/explore', className: 'dfh-btn dfh-btn-primary dfh-mt-md' }, 'Explore All Products')
      ]));
    }

    return section;
  }

  function renderHomeView() {
    const wrapper = DFH_UI.el('div', { className: 'dfh-home-view' });
    wrapper.appendChild(renderHeroSection());

    const catalogSec = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
      DFH_UI.el('div', { className: 'dfh-section-head-row' }, [
        DFH_UI.el('div', {}, [
          DFH_UI.el('h2', { className: 'dfh-h2' }, 'Discover Fintech & Digital Banking Products'),
          DFH_UI.el('p', { className: 'dfh-text-secondary dfh-mt-xs' }, 'Filter by category, search keywords, compare up to 3 options, or share permanent links.')
        ]),
        DFH_UI.el('a', { href: '#/compare', className: 'dfh-btn dfh-btn-outline dfh-btn-sm' }, 'Open Comparison View')
      ])
    ]);
    const prodMount = DFH_UI.el('div', { id: 'dfh-product-discovery-mount', className: 'dfh-mt-md' });
    catalogSec.appendChild(prodMount);
    wrapper.appendChild(catalogSec);
    renderProductDiscoveryMount(prodMount);

    const eduSec = DFH_UI.el('section', { className: 'dfh-section dfh-section-alt' }, [
      DFH_UI.el('div', { className: 'dfh-container' }, [
        DFH_UI.el('div', { className: 'dfh-section-head-row' }, [
          DFH_UI.el('div', {}, [
            DFH_UI.el('h2', { className: 'dfh-h2' }, 'Financial Education Magazine'),
            DFH_UI.el('p', { className: 'dfh-text-secondary dfh-mt-xs' }, 'Clear guides on UPI safety, zero-balance rules, credit cards, CIBIL scores, savings, and digital gold.')
          ]),
          DFH_UI.el('a', { href: '#/articles', className: 'dfh-btn dfh-btn-primary dfh-btn-sm' }, 'All 8 Guides')
        ])
      ])
    ]);
    const artMount = DFH_UI.el('div', { className: 'dfh-container dfh-mt-md' });
    eduSec.firstChild.appendChild(artMount);
    wrapper.appendChild(eduSec);
    renderArticlesMount(artMount, { showHeader: false, compactLimit: 3 });

    return wrapper;
  }

  function renderViewForRoute(route) {
    const main = document.getElementById('dfh-main-content');
    if (!main) return;
    main.textContent = '';

    // Highlight active top nav link
    document.querySelectorAll('.dfh-nav-link').forEach((a) => a.classList.remove('is-active'));

    let viewNode = null;
    let seoPayload = {
      title: APP_CONFIG.seo.defaultTitle,
      description: APP_CONFIG.seo.defaultDescription,
      canonicalUrl: APP_CONFIG.brand.canonicalUrl,
      image: APP_CONFIG.seo.defaultImage,
      ogType: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: APP_CONFIG.brand.name,
        url: APP_CONFIG.brand.canonicalUrl,
        description: APP_CONFIG.brand.description
      }
    };

    switch (route.name) {
      case 'home': {
        document.querySelector('[data-route-id="nav-home"]')?.classList.add('is-active');
        viewNode = renderHomeView();
        break;
      }
      case 'explore': {
        document.querySelector('[data-route-id="nav-explore"]')?.classList.add('is-active');
        state.productCategory = route.params?.category || 'all';
        const sec = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
          DFH_UI.renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Explore Products', href: null }]),
          DFH_UI.el('h1', { className: 'dfh-h1' }, 'Explore Digital Banking & Fintech Products'),
          DFH_UI.el('p', { className: 'dfh-lead dfh-mt-xs' }, 'Compare products across UPI, zero-balance accounts, credit cards, credit lines, smart savings, and digital gold.')
        ]);
        const m = DFH_UI.el('div', { id: 'dfh-product-discovery-mount', className: 'dfh-mt-md' });
        sec.appendChild(m);
        renderProductDiscoveryMount(m);
        viewNode = sec;
        seoPayload.title = `Explore Products — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'product': {
        document.querySelector('[data-route-id="nav-explore"]')?.classList.add('is-active');
        const prod = DFH_DATA.getProductById(route.params?.id);
        if (!prod) {
          viewNode = DFH_UI.renderShareErrorPage(route.params?.id, 'The requested financial product could not be found.');
        } else {
          if (route.shareId) DFH_ROUTER.syncCleanShareUrl(prod.id);
          viewNode = DFH_PRODUCTS.renderProductDetailView(prod, {
            onCompareToggle: handleCompareToggle,
            onShare: handleShareAction
          });
          seoPayload = {
            title: `${prod.name} (${prod.provider}) — ${APP_CONFIG.brand.name}`,
            description: prod.tagline || prod.summary,
            canonicalUrl: DFH_SHARE.buildShareUrl(prod.id),
            image: prod.image,
            ogType: 'website',
            jsonLd: {
              '@context': 'https://schema.org',
              '@type': 'FinancialProduct',
              name: prod.name,
              description: prod.summary,
              provider: { '@type': 'Organization', name: prod.provider }
            }
          };
        }
        break;
      }
      case 'articles': {
        document.querySelector('[data-route-id="nav-articles"]')?.classList.add('is-active');
        state.articleCategory = route.params?.category || 'all';
        const sec = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
          DFH_UI.renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Articles', href: null }]),
          DFH_UI.el('h1', { className: 'dfh-h1' }, 'Financial Education & Editorial Guides'),
          DFH_UI.el('p', { className: 'dfh-lead dfh-mt-xs' }, 'Practical guides on digital banking, UPI security, zero-balance accounts, credit cards, credit scores, savings, and fees.')
        ]);
        const m = DFH_UI.el('div', { className: 'dfh-mt-md' });
        sec.appendChild(m);
        renderArticlesMount(m, { showHeader: true, compactLimit: 0 });
        viewNode = sec;
        seoPayload.title = `Financial Guides & Articles — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'article': {
        document.querySelector('[data-route-id="nav-articles"]')?.classList.add('is-active');
        const art = DFH_DATA.getArticleById(route.params?.id);
        if (!art) {
          viewNode = DFH_UI.renderShareErrorPage(route.params?.id, 'The requested educational article could not be found.');
        } else {
          if (route.shareId) DFH_ROUTER.syncCleanShareUrl(art.id);
          viewNode = DFH_ARTICLES.renderArticleDetailView(art, {
            onShare: handleShareAction,
            onCompareToggle: handleCompareToggle
          });
          const author = DFH_DATA.getAuthorById(art.authorId);
          seoPayload = {
            title: `${art.title} — ${APP_CONFIG.brand.name}`,
            description: art.subtitle,
            canonicalUrl: DFH_SHARE.buildShareUrl(art.id),
            image: art.coverImage,
            ogType: 'article',
            jsonLd: {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: art.title,
              description: art.subtitle,
              datePublished: art.publishedDate,
              dateModified: art.updatedDate,
              author: { '@type': 'Person', name: author.name }
            }
          };
        }
        break;
      }
      case 'offer': {
        const offer = DFH_DATA.getOfferById(route.params?.id);
        if (!offer) {
          viewNode = DFH_UI.renderShareErrorPage(route.params?.id, 'The requested spotlight offer could not be found.');
        } else {
          if (route.shareId) DFH_ROUTER.syncCleanShareUrl(offer.id);
          DFH_OFFERS.openOfferModal(offer, { onShare: handleShareAction });
          const sec = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
            DFH_UI.renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Offer Spotlight', href: null }]),
            DFH_UI.el('h1', { className: 'dfh-h1' }, 'Spotlight Offer'),
            DFH_UI.el('div', { className: 'dfh-mt-md dfh-grid-2' }, [
              DFH_OFFERS.renderOfferCard(offer, { onShare: handleShareAction })
            ])
          ]);
          viewNode = sec;
          seoPayload.title = `${offer.title} — ${APP_CONFIG.brand.name}`;
          seoPayload.canonicalUrl = DFH_SHARE.buildShareUrl(offer.id);
        }
        break;
      }
      case 'category': {
        const slug = route.params?.slug || 'all';
        if (route.shareId) DFH_ROUTER.syncCleanShareUrl(route.shareId);
        viewNode = renderCategoryView(slug);
        seoPayload.title = `Category: ${slug} — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'compare': {
        document.querySelector('[data-route-id="nav-compare"]')?.classList.add('is-active');
        viewNode = renderCompareView(route.params?.ids || '');
        seoPayload.title = `Compare Products — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'search': {
        viewNode = renderUnifiedSearchView(route.params?.q || '');
        seoPayload.title = `Search ${route.params?.q ? `"${route.params.q}"` : ''} — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'how-it-works': {
        document.querySelector('[data-route-id="nav-how"]')?.classList.add('is-active');
        viewNode = DFH_UI.renderHowItWorksPage();
        seoPayload.title = `How It Works — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'trust-center': {
        document.querySelector('[data-route-id="nav-trust"]')?.classList.add('is-active');
        viewNode = DFH_UI.renderTrustCenterPage();
        seoPayload.title = `Trust Center — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'contact': {
        document.querySelector('[data-route-id="nav-contact"]')?.classList.add('is-active');
        viewNode = DFH_UI.renderContactPage();
        seoPayload.title = `Contact — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'privacy-policy':
      case 'terms-and-conditions':
      case 'disclaimer':
      case 'editorial-policy': {
        viewNode = DFH_UI.renderLegalPage(route.name);
        seoPayload.title = `${route.name.replace(/-/g, ' ')} — ${APP_CONFIG.brand.name}`;
        break;
      }
      case 'share-error': {
        viewNode = DFH_UI.renderShareErrorPage(route.params?.shareId, route.params?.error);
        seoPayload.title = `Invalid Share Link — ${APP_CONFIG.brand.name}`;
        break;
      }
      default: {
        viewNode = DFH_UI.renderShareErrorPage(route.params?.path, 'The page you requested could not be found.');
        seoPayload.title = `Page Not Found — ${APP_CONFIG.brand.name}`;
        break;
      }
    }

    main.appendChild(viewNode);
    DFH_UI.updateSeoMetadata(seoPayload);
    updateCompareCounterBadge();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function refreshActiveView() {
    renderViewForRoute(DFH_ROUTER.getCurrentRoute());
  }

  async function init(inlineOverride = null) {
    DFH_COMPARISON.loadFromStorage();
    renderHeader();
    renderFooter();

    const main = document.getElementById('dfh-main-content');
    if (main) {
      main.textContent = '';
      main.appendChild(
        DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
          DFH_PRODUCTS.renderProductSkeletonGrid(6)
        ])
      );
    }

    await DFH_DATA.loadAll(inlineOverride);
    renderFooter(); // Refresh social links if any were dynamically adjusted

    DFH_ROUTER.init((route) => {
      renderViewForRoute(route);
    });

    // Do not interrupt direct ?share= or #/product/ / #/article/ deep links with daily popup
    const currentRoute = DFH_ROUTER.getCurrentRoute();
    const isDeepItemRoute = ['product', 'article', 'offer', 'share-error'].includes(currentRoute.name);
    if (!isDeepItemRoute) {
      DFH_OFFERS.scheduleDailyOfferIfEligible({ onShare: handleShareAction });
    }
  }

  return {
    init,
    refreshActiveView,
    handleShareAction,
    handleCompareToggle
  };
})();

