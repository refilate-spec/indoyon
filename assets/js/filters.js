/**
 * DIGITAL FINANCE HUB - Product, Article & Unified Search Filtering Engine
 * Supports live search, category filters, featured/active toggles, sorting,
 * and cross-entity unified search across products, articles, categories, and offers.
 */
const DFH_FILTERS = (() => {
  function normalizeText(str) {
    return String(str || '').toLowerCase().trim();
  }

  function filterProducts(products, options = {}) {
    const {
      query = '',
      category = 'all',
      featuredOnly = false,
      activeOnly = true,
      sortBy = 'featured'
    } = options;

    const q = normalizeText(query);
    const cat = normalizeText(category);

    let list = products.filter((item) => {
      if (activeOnly && item.active === false) return false;
      if (featuredOnly && !item.featured) return false;

      if (cat && cat !== 'all') {
        const itemCatSlug = normalizeText(item.categorySlug);
        const itemCatName = normalizeText(item.category);
        if (itemCatSlug !== cat && itemCatName !== cat) return false;
      }

      if (q) {
        const haystack = [
          item.name,
          item.provider,
          item.tagline,
          item.summary,
          item.category,
          ...(item.keywords || [])
        ]
          .map(normalizeText)
          .join(' ');
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'provider-asc') return a.provider.localeCompare(b.provider);
      if (sortBy === 'newest') return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      // Default: featured first, then alphabetical
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return list;
  }

  function filterArticles(articles, options = {}) {
    const {
      query = '',
      category = 'all',
      filterMode = 'all', // 'all' | 'featured' | 'trending'
      sortBy = 'latest'
    } = options;

    const q = normalizeText(query);
    const cat = normalizeText(category);

    let list = articles.filter((art) => {
      if (filterMode === 'featured' && !art.featured) return false;
      if (filterMode === 'trending' && !art.trending) return false;

      if (cat && cat !== 'all') {
        if (normalizeText(art.categorySlug) !== cat && normalizeText(art.category) !== cat) {
          return false;
        }
      }

      if (q) {
        const blockText = (art.blocks || [])
          .map((b) => [b.text, b.title, ...(b.items || [])].filter(Boolean).join(' '))
          .join(' ');
        const haystack = [art.title, art.subtitle, art.category, blockText, ...(art.keywords || [])]
          .map(normalizeText)
          .join(' ');
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'oldest') return String(a.updatedDate || a.publishedDate || '').localeCompare(String(b.updatedDate || b.publishedDate || ''));
      return String(b.updatedDate || b.publishedDate || '').localeCompare(String(a.updatedDate || a.publishedDate || ''));
    });

    return list;
  }

  function unifiedSearch(rawQuery, datasetState) {
    const q = normalizeText(rawQuery);
    if (!q) {
      return {
        query: '',
        products: [],
        articles: [],
        categories: [],
        offers: [],
        totalCount: 0
      };
    }

    const products = (datasetState.products || []).filter((p) => {
      const text = [p.name, p.provider, p.category, p.tagline, p.summary, ...(p.keywords || [])]
        .map(normalizeText)
        .join(' ');
      return text.includes(q);
    });

    const articles = (datasetState.articles || []).filter((a) => {
      const text = [a.title, a.subtitle, a.category, ...(a.keywords || [])]
        .map(normalizeText)
        .join(' ');
      return text.includes(q);
    });

    const categories = APP_CONFIG.productCategories
      .filter((c) => c.slug !== 'all')
      .filter((c) => [c.label, c.slug, c.description].map(normalizeText).join(' ').includes(q));

    const offers = (datasetState.offers || []).filter((o) => {
      const text = [o.title, o.description, o.category].map(normalizeText).join(' ');
      return text.includes(q);
    });

    return {
      query: rawQuery.trim(),
      products,
      articles,
      categories,
      offers,
      totalCount: products.length + articles.length + categories.length + offers.length
    };
  }

  return {
    filterProducts,
    filterArticles,
    unifiedSearch
  };
})();

