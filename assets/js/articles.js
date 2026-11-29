
/**
 * DIGITAL FINANCE HUB - Financial Education & Editorial CMS Renderer
 * Renders editorial magazine listings, category filters, search, pagination,
 * table of contents, structured content blocks safely (no untrusted innerHTML),
 * author bio, sources, and prev/next navigation.
 */
const DFH_ARTICLES = (() => {
  function renderArticleCard(article, options = {}) {
    const { onShare = null } = options;
    const author = DFH_DATA.getAuthorById(article.authorId);

    const img = DFH_UI.el('img', {
      src: DFH_DATA.isSafeUrl(article.coverImage) ? article.coverImage : APP_CONFIG.seo.defaultImage,
      alt: article.title,
      className: 'dfh-card-img',
      loading: 'lazy'
    });
    img.addEventListener('error', () => {
      img.src = APP_CONFIG.seo.defaultImage;
    });

    const badges = [
      DFH_UI.el('span', { className: 'dfh-badge dfh-badge-cat' }, article.category),
      DFH_UI.el('span', { className: 'dfh-badge dfh-badge-neutral' }, article.readingTime)
    ];
    if (article.featured) {
      badges.push(DFH_UI.el('span', { className: 'dfh-badge dfh-badge-featured' }, 'Featured'));
    }
    if (article.trending) {
      badges.push(DFH_UI.el('span', { className: 'dfh-badge dfh-badge-emerald' }, 'Trending'));
    }

    const actions = [
      DFH_UI.el('a', {
        href: `#/article/${encodeURIComponent(article.id)}`,
        className: 'dfh-btn dfh-btn-primary dfh-btn-sm'
      }, 'Read Guide')
    ];

    if (article.shareEnabled !== false) {
      const shareBtn = DFH_UI.el('button', {
        type: 'button',
        className: 'dfh-btn dfh-btn-ghost dfh-btn-sm',
        'aria-label': `Share ${article.title}`
      }, [
        DFH_UI.icon('share-2', 15),
        DFH_UI.el('span', {}, 'Share')
      ]);
      shareBtn.addEventListener('click', () => {
        if (onShare) {
          onShare({
            id: article.id,
            contentType: 'article',
            title: article.title,
            channel: navigator.share ? 'native' : 'copy'
          });
        }
      });
      actions.push(shareBtn);
    }

    return DFH_UI.el('article', { className: 'dfh-card dfh-article-card', 'data-article-id': article.id }, [
      DFH_UI.el('div', { className: 'dfh-card-media' }, [img]),
      DFH_UI.el('div', { className: 'dfh-card-body' }, [
        DFH_UI.el('div', { className: 'dfh-card-badges' }, badges),
        DFH_UI.el('h3', { className: 'dfh-card-title' }, [
          DFH_UI.el('a', {
            href: `#/article/${encodeURIComponent(article.id)}`,
            className: 'dfh-card-title-link'
          }, article.title)
        ]),
        DFH_UI.el('p', { className: 'dfh-card-desc' }, article.subtitle),
        DFH_UI.el('p', { className: 'dfh-card-meta' }, `${author.name} • Updated ${article.updatedDate}`),
        DFH_UI.el('div', { className: 'dfh-card-actions' }, actions)
      ])
    ]);
  }

  function renderStructuredBlock(block, index) {
    if (!block || !block.type) return null;

    switch (block.type) {
      case 'paragraph':
        return DFH_UI.el('p', { className: 'dfh-article-p' }, String(block.text || ''));

      case 'heading':
        return DFH_UI.el('h2', {
          id: `toc-sec-${index}`,
          className: 'dfh-article-h2'
        }, String(block.text || ''));

      case 'subheading':
        return DFH_UI.el('h3', {
          id: `toc-sub-${index}`,
          className: 'dfh-article-h3'
        }, String(block.text || ''));

      case 'image': {
        const img = DFH_UI.el('img', {
          src: DFH_DATA.isSafeUrl(block.src) ? block.src : APP_CONFIG.seo.defaultImage,
          alt: String(block.alt || 'Educational illustration'),
          className: 'dfh-article-inline-img',
          loading: 'lazy'
        });
        img.addEventListener('error', () => {
          img.src = APP_CONFIG.seo.defaultImage;
        });
        return DFH_UI.el('figure', { className: 'dfh-article-figure' }, [
          img,
          block.caption ? DFH_UI.el('figcaption', {}, String(block.caption)) : null
        ].filter(Boolean));
      }

      case 'bulletList':
        return DFH_UI.renderBulletList(block.items || [], 'dfh-article-ul');

      case 'numberedList': {
        const items = (block.items || []).map((txt) => DFH_UI.el('li', {}, String(txt)));
        return DFH_UI.el('ol', { className: 'dfh-article-ol' }, items);
      }

      case 'highlight':
        return DFH_UI.el('div', { className: 'dfh-callout dfh-callout-emerald' }, [
          block.title ? DFH_UI.el('h4', {}, String(block.title)) : null,
          DFH_UI.el('p', {}, String(block.text || ''))
        ].filter(Boolean));

      case 'notice':
        return DFH_UI.el('div', { className: 'dfh-callout dfh-callout-warn' }, [
          DFH_UI.icon('alert-triangle', 18),
          DFH_UI.el('p', {}, String(block.text || ''))
        ]);

      case 'comparisonTable': {
        const headers = (block.headers || []).map((h) => DFH_UI.el('th', {}, String(h)));
        const rows = (block.rows || []).map((r) =>
          DFH_UI.el('tr', {}, (r || []).map((cell) => DFH_UI.el('td', {}, String(cell))))
        );
        return DFH_UI.el('div', { className: 'dfh-table-wrap dfh-my-md' }, [
          DFH_UI.el('table', { className: 'dfh-table' }, [
            DFH_UI.el('thead', {}, [DFH_UI.el('tr', {}, headers)]),
            DFH_UI.el('tbody', {}, rows)
          ])
        ]);
      }

      case 'faq': {
        const faqItems = (block.items || []).map((item) =>
          DFH_UI.el('details', { className: 'dfh-faq-item' }, [
            DFH_UI.el('summary', { className: 'dfh-faq-q' }, String(item.question || '')),
            DFH_UI.el('p', { className: 'dfh-faq-a' }, String(item.answer || ''))
          ])
        );
        return DFH_UI.el('div', { className: 'dfh-faq-group dfh-my-md' }, [
          DFH_UI.el('h3', { className: 'dfh-article-h3' }, 'Frequently Asked Questions'),
          ...faqItems
        ]);
      }

      case 'sourceLinks': {
        const links = (block.items || []).map((src) =>
          DFH_UI.el('li', {}, [
            DFH_UI.el('a', {
              href: DFH_DATA.sanitizeExternalUrl(src.url),
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'dfh-link-inline'
            }, String(src.label || src.url))
          ])
        );
        return DFH_UI.el('ul', { className: 'dfh-article-ul' }, links);
      }

      default:
        return block.text ? DFH_UI.el('p', { className: 'dfh-article-p' }, String(block.text)) : null;
    }
  }

  function renderArticleDetailView(article, handlers = {}) {
    const { onShare, onCompareToggle } = handlers;
    const articles = DFH_DATA.getState().articles || [];
    const author = DFH_DATA.getAuthorById(article.authorId);
    const shareUrl = DFH_SHARE.buildShareUrl(article.id);

    const currentIdx = articles.findIndex((a) => a.id === article.id);
    const prevArticle = currentIdx > 0 ? articles[currentIdx - 1] : null;
    const nextArticle = currentIdx >= 0 && currentIdx < articles.length - 1 ? articles[currentIdx + 1] : null;

    // Build Table of Contents from headings
    const tocItems = [];
    (article.blocks || []).forEach((blk, idx) => {
      if (blk.type === 'heading' && blk.text) {
        tocItems.push({ id: `toc-sec-${idx}`, text: String(blk.text) });
      }
    });

    const tocBox = DFH_UI.el('aside', { className: 'dfh-card dfh-pad-md dfh-toc-box', 'aria-label': 'Table of Contents' }, [
      DFH_UI.el('h2', { className: 'dfh-toc-title' }, 'On This Guide'),
      tocItems.length
        ? DFH_UI.el('ul', { className: 'dfh-toc-list' }, tocItems.map((t) =>
            DFH_UI.el('li', {}, [
              DFH_UI.el('a', { href: `#${t.id}`, className: 'dfh-toc-link' }, t.text)
            ])
          ))
        : DFH_UI.el('p', { className: 'dfh-text-secondary dfh-text-sm' }, 'Complete educational guide below.')
    ]);

    const bodyNodes = (article.blocks || [])
      .map((blk, idx) => renderStructuredBlock(blk, idx))
      .filter(Boolean);

    const sourcesBox = (article.sources && article.sources.length > 0)
      ? DFH_UI.el('div', { className: 'dfh-card dfh-pad-md dfh-mt-lg' }, [
          DFH_UI.el('h3', { className: 'dfh-h3' }, 'Reference & Regulatory Sources'),
          DFH_UI.el('ul', { className: 'dfh-article-ul' }, article.sources.map((s) =>
            DFH_UI.el('li', {}, [
              DFH_UI.el('a', {
                href: DFH_DATA.sanitizeExternalUrl(s.url),
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'dfh-link-inline'
              }, s.label)
            ])
          ))
        ])
      : null;

    const authorBox = DFH_UI.el('div', { className: 'dfh-card dfh-pad-md dfh-mt-lg dfh-author-box' }, [
      DFH_UI.el('div', {}, [
        DFH_UI.el('span', { className: 'dfh-badge dfh-badge-neutral' }, 'Author & Editorial Note'),
        DFH_UI.el('h3', { className: 'dfh-h3 dfh-mt-xs' }, author.name),
        DFH_UI.el('p', { className: 'dfh-text-sm dfh-text-secondary' }, `${author.role} • ${author.credentials}`),
        DFH_UI.el('p', { className: 'dfh-mt-xs dfh-text-sm' }, author.bio),
        DFH_UI.el('p', { className: 'dfh-mt-xs dfh-text-xs dfh-text-secondary' }, 'Educational content only — not personalized financial, tax, or investment advice.')
      ])
    ]);

    const prevNextNav = DFH_UI.el('nav', { className: 'dfh-prev-next dfh-mt-lg', 'aria-label': 'Adjacent Articles' }, [
      prevArticle
        ? DFH_UI.el('a', { href: `#/article/${encodeURIComponent(prevArticle.id)}`, className: 'dfh-prev-next-link' }, `← Previous: ${prevArticle.title}`)
        : DFH_UI.el('span', {}),
      nextArticle
        ? DFH_UI.el('a', { href: `#/article/${encodeURIComponent(nextArticle.id)}`, className: 'dfh-prev-next-link dfh-text-right' }, `Next: ${nextArticle.title} →`)
        : DFH_UI.el('span', {})
    ]);

    const relatedProducts = (article.relatedProductIds || [])
      .map((id) => DFH_DATA.getProductById(id))
      .filter(Boolean);

    const relatedArticles = (article.relatedArticleIds || [])
      .map((id) => DFH_DATA.getArticleById(id))
      .filter(Boolean)
      .filter((a) => a.id !== article.id);

    const coverImg = DFH_UI.el('img', {
      src: DFH_DATA.isSafeUrl(article.coverImage) ? article.coverImage : APP_CONFIG.seo.defaultImage,
      alt: article.title,
      className: 'dfh-article-cover-img'
    });
    coverImg.addEventListener('error', () => {
      coverImg.src = APP_CONFIG.seo.defaultImage;
    });

    const container = DFH_UI.el('section', { className: 'dfh-section dfh-container' }, [
      DFH_UI.renderBreadcrumb([
        { label: 'Home', href: '#/' },
        { label: 'Articles', href: '#/articles' },
        { label: article.title, href: null }
      ]),

      DFH_UI.el('header', { className: 'dfh-article-header' }, [
        DFH_UI.el('div', { className: 'dfh-card-badges' }, [
          DFH_UI.el('span', { className: 'dfh-badge dfh-badge-cat' }, article.category),
          DFH_UI.el('span', { className: 'dfh-badge dfh-badge-neutral' }, article.readingTime),
          DFH_UI.el('span', { className: 'dfh-badge dfh-badge-neutral' }, `ID: ${article.id}`)
        ]),
        DFH_UI.el('h1', { className: 'dfh-detail-title' }, article.title),
        DFH_UI.el('p', { className: 'dfh-detail-summary' }, article.subtitle),
        DFH_UI.el('p', { className: 'dfh-card-meta' }, `By ${author.name} • Published ${article.publishedDate} • Updated ${article.updatedDate}`),
        DFH_UI.renderShareBar({
          id: article.id,
          contentType: 'article',
          title: article.title,
          shareUrl,
          onShare
        })
      ]),

      coverImg,

      DFH_UI.el('div', { className: 'dfh-article-layout dfh-mt-lg' }, [
        tocBox,
        DFH_UI.el('article', { className: 'dfh-card dfh-pad-lg dfh-article-body' }, [
          ...bodyNodes,
          sourcesBox,
          authorBox
        ].filter(Boolean))
      ]),

      prevNextNav
    ]);

    if (relatedProducts.length > 0) {
      const grid = DFH_UI.el('div', { className: 'dfh-grid-3' });
      relatedProducts.slice(0, 3).forEach((p) => {
        grid.appendChild(DFH_PRODUCTS.renderProductCard(p, {
          showCompare: true,
          showShare: true,
          onCompareToggle,
          onShare
        }));
      });
      container.appendChild(
        DFH_UI.el('div', { className: 'dfh-mt-xl' }, [
          DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-md' }, 'Relevant Products Mentioned'),
          grid
        ])
      );
    }

    if (relatedArticles.length > 0) {
      const grid = DFH_UI.el('div', { className: 'dfh-grid-2' });
      relatedArticles.slice(0, 2).forEach((ra) => {
        grid.appendChild(renderArticleCard(ra, { onShare }));
      });
      container.appendChild(
        DFH_UI.el('div', { className: 'dfh-mt-xl' }, [
          DFH_UI.el('h2', { className: 'dfh-h2 dfh-mb-md' }, 'More Financial Guides'),
          grid
        ])
      );
    }

    return container;
  }

  return {
    renderArticleCard,
    renderArticleDetailView
  };
})();
