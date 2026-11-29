/**
 * DIGITAL FINANCE HUB - Data Loader & Fallback Store
 * Fetches external JSON datasets safely with HTTP/HTTPS URL validation,
 * schema normalization, and deterministic fallback datasets if offline/missing.
 */
const DFH_DATA = (() => {
  const FALLBACK_PRODUCTS = [
    {
      id: 'product-paytm-upi-001',
      slug: 'paytm-upi-payments',
      contentType: 'product',
      canonicalPath: '#/product/product-paytm-upi-001',
      shareEnabled: true,
      featured: true,
      active: true,
      name: 'Paytm UPI & QR Payments',
      provider: 'One97 Communications (Paytm)',
      category: 'Instant UPI',
      categorySlug: 'instant-upi',
      tagline: 'Instant bank-to-bank UPI transfers, QR merchant payments, and utility bill management.',
      summary: 'A widely used digital payments application enabling instant UPI transfers, UPI Lite payments, and bill management.',
      illustrativeNote: 'Illustrative fallback record. Verify current terms on the official provider website.',
      image: APP_CONFIG.seo.defaultImage,
      officialUrl: 'https://paytm.com',
      affiliateParams: {},
      keywords: ['upi', 'paytm', 'qr', 'instant transfer'],
      benefits: ['Zero consumer fee for standard UPI transfers', 'Supports UPI Lite and recurring AutoPay'],
      features: ['Multi-bank linking via NPCI UPI', 'QR scan & pay', 'Bill reminders'],
      eligibility: ['Indian resident with bank account linked to mobile number'],
      feesAndCharges: [{ item: 'Standard UPI Transfer', detail: '₹0' }],
      pros: ['Wide QR acceptance', 'Supports UPI Lite'],
      considerations: ['Subject to NPCI and bank daily UPI limits'],
      termsSummary: 'Subject to NPCI UPI rules and provider terms.',
      comparisonSpecs: {
        accountType: 'UPI Payment Interface',
        minBalance: '₹0 (Linked Bank Dependent)',
        annualFee: '₹0',
        keyHighlight: 'UPI Lite & RuPay Credit on UPI',
        onboarding: 'Mobile App + SIM Verification'
      },
      relatedProductIds: ['product-kotak-811-007'],
      relatedArticleIds: ['article-upi-safety-001'],
      updatedAt: '2026-11-01'
    },
    {
      id: 'product-kotak-811-007',
      slug: 'kotak-811-digital-savings',
      contentType: 'product',
      canonicalPath: '#/product/product-kotak-811-007',
      shareEnabled: true,
      featured: true,
      active: true,
      name: 'Kotak 811 Digital Zero-Balance Account',
      provider: 'Kotak Mahindra Bank',
      category: 'Zero-Balance Accounts',
      categorySlug: 'zero-balance-accounts',
      tagline: 'Full-KYC digital savings account with zero minimum balance requirement and instant virtual debit card.',
      summary: 'Digital-first savings account with Video KYC onboarding and zero AMB on eligible variants.',
      illustrativeNote: 'Illustrative fallback record. Verify current terms on Kotak Mahindra Bank official website.',
      image: APP_CONFIG.seo.defaultImage,
      officialUrl: 'https://www.kotak.com',
      affiliateParams: {},
      keywords: ['kotak 811', 'zero balance', 'savings', 'video kyc'],
      benefits: ['Zero minimum balance on eligible 811 variant', 'Instant virtual debit card'],
      features: ['Video KYC', 'In-app card controls', 'NEFT/RTGS/IMPS/UPI'],
      eligibility: ['Resident Indian aged 18+ with PAN and Aadhaar'],
      feesAndCharges: [{ item: 'Minimum Balance', detail: '₹0 on zero-balance variant' }],
      pros: ['Zero AMB requirement', 'Scheduled commercial bank'],
      considerations: ['Physical card or specific add-ons may carry separate charges'],
      termsSummary: 'Subject to RBI guidelines and bank schedule of charges.',
      comparisonSpecs: {
        accountType: 'Full-Service Digital Savings Account',
        minBalance: '₹0',
        annualFee: '₹0 (Virtual Card)',
        keyHighlight: 'Video KYC + Instant Virtual Card',
        onboarding: '100% Digital Video KYC'
      },
      relatedProductIds: ['product-paytm-upi-001'],
      relatedArticleIds: ['article-zero-balance-001'],
      updatedAt: '2026-11-01'
    }
  ];

  const FALLBACK_ARTICLES = [
    {
      id: 'article-upi-safety-001',
      slug: 'upi-safety-guide-prevent-payment-scams',
      contentType: 'article',
      canonicalPath: '#/article/article-upi-safety-001',
      shareEnabled: true,
      featured: true,
      trending: true,
      title: 'UPI Safety Handbook: How to Prevent Collect-Request and QR Scams',
      subtitle: 'Essential security habits to protect your linked bank accounts.',
      category: 'Payments & UPI',
      categorySlug: 'payments-upi',
      authorId: 'author-editorial-desk-001',
      publishedDate: '2026-10-15',
      updatedDate: '2026-11-18',
      readingTime: '5 min read',
      coverImage: APP_CONFIG.seo.defaultImage,
      keywords: ['upi safety', 'upi pin', 'scam'],
      blocks: [
        {
          type: 'paragraph',
          text: 'You never need to enter your UPI PIN to receive money. Always verify the recipient name before authorizing any payment.'
        }
      ],
      sources: [{ label: 'NPCI Official Site', url: 'https://www.npci.org.in' }],
      relatedProductIds: ['product-paytm-upi-001'],
      relatedArticleIds: []
    }
  ];

  const FALLBACK_CATEGORIES = [
    {
      id: 'category-payments-upi',
      slug: 'payments-upi',
      contentType: 'category',
      canonicalPath: '#/category/payments-upi',
      shareEnabled: true,
      name: 'Payments & UPI',
      description: 'NPCI payment rails and UPI security practices.'
    },
    {
      id: 'category-digital-banking',
      slug: 'digital-banking',
      contentType: 'category',
      canonicalPath: '#/category/digital-banking',
      shareEnabled: true,
      name: 'Digital Banking',
      description: 'Digital banking accounts and onboarding.'
    }
  ];

  const FALLBACK_AUTHORS = [
    {
      id: 'author-editorial-desk-001',
      name: 'Digital Finance Hub Editorial Desk',
      role: 'Fintech Research & Consumer Finance Team',
      bio: 'Independent financial education desk.',
      credentials: 'Editorial Review Board'
    }
  ];

  const FALLBACK_OFFERS = [
    {
      id: 'offer-digital-savings-001',
      slug: 'zero-balance-checklist-guide-offer',
      contentType: 'offer',
      canonicalPath: '#/offer/offer-digital-savings-001',
      shareEnabled: true,
      featured: true,
      active: true,
      category: 'Smart Savings',
      title: 'Zero-Balance & Digital Savings Comparison Checklist',
      description: 'Review Video KYC, DICGC coverage, and account fee schedules before opening an account.',
      image: APP_CONFIG.seo.defaultImage,
      ctaLabel: 'Explore Accounts',
      link: '#/explore?category=zero-balance-accounts',
      startDate: '2026-01-01',
      endDate: '2027-12-31',
      disclosure: 'Informational spotlight only.'
    }
  ];

  const state = {
    loaded: false,
    usingFallback: false,
    products: [],
    articles: [],
    articleCategories: [],
    authors: [],
    offers: []
  };

  function isSafeUrl(url) {
    if (typeof url !== 'string' || !url.trim()) return false;
    const trimmed = url.trim();
    if (trimmed.startsWith('data:image/svg+xml;utf8,')) return true;
    if (trimmed.startsWith('#/')) return true;
    try {
      const parsed = new URL(trimmed, window.location.origin);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  function sanitizeExternalUrl(url, fallback = 'https://www.rbi.org.in') {
    if (typeof url !== 'string' || !url.trim()) return fallback;
    try {
      const parsed = new URL(url.trim(), window.location.origin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
      return fallback;
    } catch (_) {
      return fallback;
    }
  }

  function normalizeProduct(raw) {
    const id = String(raw.id || '').trim();
    const slug = String(raw.slug || id).trim();
    return {
      ...raw,
      id,
      slug,
      contentType: 'product',
      canonicalPath: String(raw.canonicalPath || `#/product/${id}`).trim(),
      shareEnabled: raw.shareEnabled !== false,
      featured: Boolean(raw.featured),
      active: raw.active !== false,
      name: String(raw.name || 'Unnamed Product').trim(),
      provider: String(raw.provider || 'Provider').trim(),
      category: String(raw.category || 'Instant UPI').trim(),
      categorySlug: String(raw.categorySlug || 'instant-upi').trim(),
      tagline: String(raw.tagline || '').trim(),
      summary: String(raw.summary || '').trim(),
      illustrativeNote: String(raw.illustrativeNote || APP_CONFIG.brand.illustrativeDataNotice).trim(),
      image: isSafeUrl(raw.image) ? raw.image : APP_CONFIG.seo.defaultImage,
      officialUrl: sanitizeExternalUrl(raw.officialUrl),
      affiliateParams: (raw.affiliateParams && typeof raw.affiliateParams === 'object') ? raw.affiliateParams : {},
      keywords: Array.isArray(raw.keywords) ? raw.keywords.map(String) : [],
      benefits: Array.isArray(raw.benefits) ? raw.benefits.map(String) : [],
      features: Array.isArray(raw.features) ? raw.features.map(String) : [],
      eligibility: Array.isArray(raw.eligibility) ? raw.eligibility.map(String) : [],
      feesAndCharges: Array.isArray(raw.feesAndCharges) ? raw.feesAndCharges : [],
      pros: Array.isArray(raw.pros) ? raw.pros.map(String) : [],
      considerations: Array.isArray(raw.considerations) ? raw.considerations.map(String) : [],
      termsSummary: String(raw.termsSummary || '').trim(),
      comparisonSpecs: (raw.comparisonSpecs && typeof raw.comparisonSpecs === 'object') ? raw.comparisonSpecs : {},
      relatedProductIds: Array.isArray(raw.relatedProductIds) ? raw.relatedProductIds.map(String) : [],
      relatedArticleIds: Array.isArray(raw.relatedArticleIds) ? raw.relatedArticleIds.map(String) : [],
      updatedAt: String(raw.updatedAt || '2026-11-01').trim()
    };
  }

  function normalizeArticle(raw) {
    const id = String(raw.id || '').trim();
    const slug = String(raw.slug || id).trim();
    return {
      ...raw,
      id,
      slug,
      contentType: 'article',
      canonicalPath: String(raw.canonicalPath || `#/article/${id}`).trim(),
      shareEnabled: raw.shareEnabled !== false,
      featured: Boolean(raw.featured),
      trending: Boolean(raw.trending),
      title: String(raw.title || 'Untitled Guide').trim(),
      subtitle: String(raw.subtitle || '').trim(),
      category: String(raw.category || 'Digital Banking').trim(),
      categorySlug: String(raw.categorySlug || 'digital-banking').trim(),
      authorId: String(raw.authorId || 'author-editorial-desk-001').trim(),
      publishedDate: String(raw.publishedDate || '2026-10-01').trim(),
      updatedDate: String(raw.updatedDate || '2026-11-01').trim(),
      readingTime: String(raw.readingTime || '5 min read').trim(),
      coverImage: isSafeUrl(raw.coverImage) ? raw.coverImage : APP_CONFIG.seo.defaultImage,
      keywords: Array.isArray(raw.keywords) ? raw.keywords.map(String) : [],
      blocks: Array.isArray(raw.blocks) ? raw.blocks : [],
      sources: Array.isArray(raw.sources)
        ? raw.sources.map((s) => ({
            label: String(s.label || 'Official Source').trim(),
            url: sanitizeExternalUrl(s.url)
          }))
        : [],
      relatedProductIds: Array.isArray(raw.relatedProductIds) ? raw.relatedProductIds.map(String) : [],
      relatedArticleIds: Array.isArray(raw.relatedArticleIds) ? raw.relatedArticleIds.map(String) : []
    };
  }

  function normalizeOffer(raw) {
    const id = String(raw.id || '').trim();
    const slug = String(raw.slug || id).trim();
    return {
      ...raw,
      id,
      slug,
      contentType: 'offer',
      canonicalPath: String(raw.canonicalPath || `#/offer/${id}`).trim(),
      shareEnabled: raw.shareEnabled !== false,
      featured: Boolean(raw.featured),
      active: raw.active !== false,
      category: String(raw.category || 'Smart Savings').trim(),
      title: String(raw.title || 'Spotlight Offer').trim(),
      description: String(raw.description || '').trim(),
      image: isSafeUrl(raw.image) ? raw.image : APP_CONFIG.seo.defaultImage,
      ctaLabel: String(raw.ctaLabel || 'Learn More').trim(),
      link: String(raw.link || '#/explore').trim(),
      startDate: String(raw.startDate || '2026-01-01').trim(),
      endDate: String(raw.endDate || '2027-12-31').trim(),
      disclosure: String(raw.disclosure || 'Informational notice.').trim()
    };
  }

  async function fetchJsonSafe(path, fallbackArray) {
    try {
      const response = await fetch(path, { cache: 'no-store' });
      if (!response.ok) {
        state.usingFallback = true;
        return fallbackArray;
      }
      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        state.usingFallback = true;
        return fallbackArray;
      }
      return data;
    } catch (_) {
      state.usingFallback = true;
      return fallbackArray;
    }
  }

  async function loadAll(inlineOverride = null) {
    if (inlineOverride) {
      state.products = (inlineOverride.products || FALLBACK_PRODUCTS).map(normalizeProduct);
      state.articles = (inlineOverride.articles || FALLBACK_ARTICLES).map(normalizeArticle);
      state.articleCategories = inlineOverride.articleCategories || FALLBACK_CATEGORIES;
      state.authors = inlineOverride.authors || FALLBACK_AUTHORS;
      state.offers = (inlineOverride.offers || FALLBACK_OFFERS).map(normalizeOffer);
      state.loaded = true;
      return state;
    }

    const src = APP_CONFIG.dataSources;
    const [rawProducts, rawArticles, rawCategories, rawAuthors, rawOffers] = await Promise.all([
      fetchJsonSafe(src.products, FALLBACK_PRODUCTS),
      fetchJsonSafe(src.articles, FALLBACK_ARTICLES),
      fetchJsonSafe(src.articleCategories, FALLBACK_CATEGORIES),
      fetchJsonSafe(src.authors, FALLBACK_AUTHORS),
      fetchJsonSafe(src.offers, FALLBACK_OFFERS)
    ]);

    state.products = rawProducts.map(normalizeProduct).filter((p) => p.id);
    state.articles = rawArticles.map(normalizeArticle).filter((a) => a.id);
    state.articleCategories = rawCategories;
    state.authors = rawAuthors;
    state.offers = rawOffers.map(normalizeOffer).filter((o) => o.id);
    state.loaded = true;
    return state;
  }

  function getState() {
    return state;
  }

  function getProductById(id) {
    return state.products.find((p) => p.id === id || p.slug === id) || null;
  }

  function getArticleById(id) {
    return state.articles.find((a) => a.id === id || a.slug === id) || null;
  }

  function getOfferById(id) {
    return state.offers.find((o) => o.id === id || o.slug === id) || null;
  }

  function getAuthorById(id) {
    return state.authors.find((au) => au.id === id) || FALLBACK_AUTHORS[0];
  }

  function getCategoryByShareId(shareId) {
    const prodCat = APP_CONFIG.productCategories.find((c) => c.shareId === shareId);
    if (prodCat) {
      return {
        id: prodCat.shareId,
        slug: prodCat.slug,
        contentType: 'category',
        canonicalPath: `#/category/${prodCat.slug}`,
        shareEnabled: true,
        name: prodCat.label,
        description: prodCat.description,
        scope: 'product'
      };
    }
    const artCat = state.articleCategories.find((c) => c.id === shareId || `category-${c.slug}` === shareId);
    if (artCat) {
      return {
        ...artCat,
        contentType: 'category',
        shareEnabled: true,
        scope: 'article'
      };
    }
    return null;
  }

  return {
    loadAll,
    getState,
    getProductById,
    getArticleById,
    getOfferById,
    getAuthorById,
    getCategoryByShareId,
    isSafeUrl,
    sanitizeExternalUrl
  };
})();

