/**
 * DIGITAL FINANCE HUB - Product Discovery & Detail Renderer
 * Builds product cards, skeletons, empty states, and complete product detail views
 * with safe DOM methods, share controls, compare toggles, and affiliate-safe links.
 */
const DFH_PRODUCTS = (() => {
  function renderProductSkeletonGrid(count = 6) {
    const grid = DFH_UI.el('div', { className: 'dfh-grid-3', 'aria-busy': 'true' });
    for (let i = 0; i < count; i += 1) {
      const card = DFH_UI.el('div', { className: 'dfh-card dfh-skeleton-card' }, [
        DFH_UI.el('div', { className: 'dfh-skeleton dfh-skeleton-img' }),
        DFH_UI.el('div', { className: 'dfh-skeleton dfh-skeleton-line w-2-3' }),
        DFH_UI.el('div', { className: 'dfh-skeleton dfh-skeleton-line w-full' }),
        DFH_UI.el('div', { className: 'dfh-skeleton dfh-skeleton-line w-1-2' })
      ]);
      grid.appendChild(card);
    }
    return grid;
  }

  function renderProductCard(product, options = {}) {
    const { showCompare = true, showShare = true, onCompareToggle = null, onShare = null } = options;
    const isCompared = DFH_COMPARISON.isSelected(product.id);

    const badges = [
      DFH_UI.el('span', { className: 'dfh-badge dfh-badge-cat' }, product.category)
    ];
    if (product.featured) {
      badges.push(DFH_UI.el('span', { className: 'dfh-badge dfh-badge-featured' }, 'Featured'));
    }

    const imgEl = DFH_UI.el('img', {
      src: DFH_DATA.isSafeUrl(product.image) ? product.image : APP_CONFIG.seo.defaultImage,
      alt: `${product.name} by ${product.provider}`,
      className: 'dfh-card-img',
      loading: 'lazy'
    });
    imgEl.addEventListener('error', () => {
      imgEl.src = APP_CONFIG.seo.defaultImage;
    });

    const titleLink = DFH_UI.el('a', {
      href: `#/product/${encodeURIComponent(product.id)}`,
      className: 'dfh-card-title-link'
    }, product.name);

    const footerActions = [
      DFH_UI.el('a', {
        href: `#/product/${encodeURIComponent(product.id)}`,
        className: 'dfh-btn dfh-btn-primary dfh-btn-sm'
      }, 'View Details')
    ];

    if (showCompare) {
      const cmpBtn = DFH_UI.el('button', {
        type: 'button',
        className: `dfh-btn dfh-btn-sm ${isCompared ? 'dfh-btn-emerald' : 'dfh-btn-ghost'}`,
        'aria-pressed': String(isCompared),
        'data-compare-id': product.id
      }, isCompared ? 'Compared ✓' : 'Compare');

      cmpBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (onCompareToggle) onCompareToggle(product.id);
      });
      footerActions.push(cmpBtn);
    }

    if (showShare && product.shareEnabled !== false) {
      const shareBtn = DFH_UI.el('button', {
        type: 'button',
        className: 'dfh-btn dfh-btn-ghost dfh-btn-sm',
        'aria-label': `Share ${product.name}`,
        title: `Share ${product.name} (ID: ${product.id})`
      }, [
        DFH_UI.icon('share-2', 15),
        DFH_UI.el('span', {}, 'Share')
      ]);
      shareBtn.addEventListener('click', () => {
        if (onShare) {
          onShare({
            id: product.id,
            contentType: 'product',
            title: product.name,
            channel: navigator.share ? 'native' : 'copy'
          });
        }
      });
      footerActions.push(shareBtn);
    }

    return DFH_UI.el('article', { className: 'dfh-card dfh-product-card', 'data-product-id': product.id }, [
      DFH_UI.el('div', { className: 'dfh-card-media' }, [imgEl]),
      DFH_UI.el('div', { className: 'dfh-card-body' }, [
        DFH_UI.el('div', { className: 'dfh-card-badges' }, badges),
        DFH_UI.el('h3', { className: 'dfh-card-title' }, [titleLink]),
        DFH_UI.el('p', { className: 'dfh-card-provider' }, `Provider: ${product.provider}`),
        DFH_UI.el('p', { className: 'dfh-card-desc' }, product.tagline || product.summary),
        DFH_UI.el('p', { className: 'dfh-card-micro-note' }, 'Illustrative comparison listing • Verify on official site'),
        DFH_UI.el('div', { className: 'dfh-card-actions' }, footerActions)
      ])
    ]);
  }

  function renderProductEmptyState(onReset) {
    return DFH_UI.el('div', { className: 'dfh-empty-state' }, [
      DFH_UI.icon('search-x', 36),
      DFH_UI.el('h3', {}, 'No Matching Financial Products Found'),
      DFH_UI.el('p', {}, 'Try clearing your search keyword, switching categories, or resetting active filters.'),
      DFH_UI.el('button', {
        type: 'button',
        className: 'dfh-btn dfh-btn-primary',
        onClick: onReset
      }, 'Reset All Filters')
    ]);
  }

  function renderProductDetailView(product, handlers = {}) {
    const { onCompareToggle, onShare, onOpenOfficial } = handlers;
    const allProducts = DFH_DATA.getState().products || [];
    const allArticles = DFH_DATA.getState().articles || [];
    const isCompared = DFH_COMPARISON.isSelected(product.id);
    const shareUrl = DFH_SHARE.buildShareUrl(product.id);
    const officialHref = DFH_SHARE.appendApprovedAffiliateParams(product.officialUrl, product);

    const relatedProducts = (product.relatedProductIds || [])
      .map((id) => DFH_DATA.getProductById(id))
      .filter(Boolean)
      .filter((p) => p.id !== product.id);

    const relatedArticles = (product.relatedArticleIds || [])
      .map((id) => DFH_DATA.getArticleById(id))
      .filter(Boolean);

    const breadcrumb = DFH_UI.renderBreadcrumb([
      { label: 'Home', href: '#/' },
      { label: product.category, href: `#/explore?category=${encodeURIComponent(product.categorySlug)}` },
      { label: product.name, href: null }
    ]);

    const feesRows = (product.feesAndCharges || []).map((row) =>
      DFH_UI.el('tr', {}, [
        DFH_UI.el('td', { className: 'dfh-font-semibold' }, String(row.item || '')),
        DFH_UI.el('td', {}, String(row.detail || ''))
      ])
    );

    const officialBtn = DFH_UI.el('a', {
      href: officialHref,
      target: '_blank',
      rel: 'noopener noreferrer',
      className: 'dfh-btn dfh-btn-emerald'
    }, [
      DFH_UI.icon('external-link', 16),
      DFH_UI.el('span', {}, 'Visit Official Provider')
    ]);
    officialBtn.addEventListener('click', () => {
      if (onOpenOfficial) onOpenOfficial(product);
    });

    const compareBtn = DFH_UI.el('button', {
      type: 'button',
      className: `dfh-btn ${isCompared ? 'dfh-btn-navy' : 'dfh-btn-outline'}`
    }, isCompared ? 'In Comparison (Remove)' : 'Add to Compare (Max 3)');
    compareBtn.addEventListener('click', () => {
      if (onCompareToggle) onCompareToggle(product.id);
    });

    const heroImg = DFH_UI.el('img', {
      src: DFH_DATA.isSafeUrl(product.image) ? product.image : APP_CONFIG.seo.defaultImage,
      alt: product.name,
      className: 'dfh-detail-hero-img'
    });
    heroImg.addEventListener('error', () => {
      heroImg.src = APP_CONFIG.seo.defaultImage;
    });

    const detailContainer = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
      breadcrumb,
      DFH_UI.el('div', { className: 'dfh-detail-header' }, [
        DFH_UI.el('div', { className: 'dfh-detail-main-info' }, [
          DFH_UI.el('div', { className: 'dfh-card-badges' }, [
            DFH_UI.el('span', { className: 'dfh-badge dfh-badge-cat' }, product.category),
            DFH_UI.el('span', { className: 'dfh-badge dfh-badge-neutral' }, `Permanent ID: ${product.id}`)
          ]),
          DFH_UI.el('h1', { className: 'dfh-detail-title' }, product.name),
          DFH_UI.el('p', { className: 'dfh-detail-provider' }, `Provider: ${product.provider} • Updated: ${product.updatedAt}`),
          DFH_UI.el('p', { className: 'dfh-detail-summary' }, product.summary),
          DFH_UI.el('div', { className: 'dfh-detail-cta-row' }, [officialBtn, compareBtn]),
          DFH_UI.el('div', { className: 'dfh-disclosure-box' }, [
            DFH_UI.icon('info', 16),
            DFH_UI.el('p', {}, `${product.illustrativeNote} External links open the provider's official portal in a new tab. We do not open accounts or process payments directly on this site.`)
          ])
        ]),
        DFH_UI.el('div', { className: 'dfh-detail-media-col' }, [
          heroImg,
          DFH_UI.renderShareBar({
            id: product.id,
            contentType: 'product',
            title: product.name,
            shareUrl,
            onShare
          })
        ])
      ]),

      DFH_UI.el('div', { className: 'dfh-detail-grid-2' }, [
        DFH_UI.el('div', { className: 'dfh-card dfh-pad-lg' }, [
          DFH_UI.el('h2', { className: 'dfh-h3' }, 'Key Benefits'),
          DFH_UI.renderBulletList(product.benefits || [])
        ]),
        DFH_UI.el('div', { className: 'dfh-card dfh-pad-lg' }, [
          DFH_UI.el('h2', { className: 'dfh-h3' }, 'Core Features'),
          DFH_UI.renderBulletList(product.features || [])
        ])
      ]),

      DFH_UI.el('div', { className: 'dfh-detail-grid-2 dfh-mt-lg' }, [
        DFH_UI.el('div', { className: 'dfh-card dfh-pad-lg' }, [
          DFH_UI.el('h2', { className: 'dfh-h3' }, 'Eligibility Criteria'),
          DFH_UI.renderBulletList(product.eligibility || [])
        ]),
        DFH_UI.el('div', { className: 'dfh-card dfh-pad-lg' }, [
          DFH_UI.el('h2', { className: 'dfh-h3' }, 'Pros & Important Considerations'),
          DFH_UI.el('h4', { className: 'dfh-sub-label dfh-text-emerald' }, 'Advantages'),
          DFH_UI.renderBulletList(product.pros || []),
          DFH_UI.el('h4', { className: 'dfh-sub-label dfh-mt-md' }, 'Things to Consider'),
          DFH_UI.renderBulletList(product.considerations || [])
        ])
      ]),

      DFH_UI.el('div', { className: 'dfh-card dfh-pad-lg dfh-mt-lg' }, [
        DFH_UI.el('h2', { className: 'dfh-h3' }, 'Fees, Charges & Terms Summary'),
        DFH_UI.el('div', { className: 'dfh-table-wrap' }, [
          DFH_UI.el('table', { className: 'dfh-table' }, [
            DFH_UI.el('thead', {}, [
              DFH_UI.el('tr', {}, [
                DFH_UI.el('th', {}, 'Fee / Charge Item'),
                DFH_UI.el('th', {}, 'Indicative / Verified Schedule Detail')
              ])
            ]),
            DFH_UI.el('tbody', {}, feesRows.length ? feesRows : [
              DFH_UI.el('tr', {}, [
                DFH_UI.el('td', { colSpan: '2' }, 'Verify fee schedule directly on the official provider portal.')
              ])
            ])
          ])
        ]),
        DFH_UI.el('p', { className: 'dfh-mt-md dfh-text-secondary' }, `Terms Summary: ${product.termsSummary}`)
      ])
    ]);

    if (relatedProducts.length > 0) {
      const relProdGrid = DFH_UI.el('div', { className: 'dfh-grid-3' });
      relatedProducts.slice(0, 3).forEach((rp) => {
        relProdGrid.appendChild(renderProductCard(rp, {
          showCompare: true,
          showShare: true,
          onCompareToggle,
          onShare
        }));
      });
      detailContainer.appendChild(
        DFH_UI.el('div', { className: 'dfh-mt-xl' }, [
          DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-md' }, 'Related Financial Products'),
          relProdGrid
        ])
      );
    }

    if (relatedArticles.length > 0) {
      const relArtList = DFH_UI.el('div', { className: 'dfh-grid-2' });
      relatedArticles.forEach((art) => {
        relArtList.appendChild(DFH_ARTICLES.renderArticleCard(art, { onShare }));
      });
      detailContainer.appendChild(
        DFH_UI.el('div', { className: 'dfh-mt-xl' }, [
          DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-md' }, 'Related Educational Guides'),
          relArtList
        ])
      );
    }

    return detailContainer;
  }

  return {
    renderProductSkeletonGrid,
    renderProductCard,
    renderProductEmptyState,
    renderProductDetailView
  };
})();

