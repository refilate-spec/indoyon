/**
 * DIGITAL FINANCE HUB - Central Configuration
 * Single source of truth for brand identity, navigation, categories, SEO,
 * share settings, affiliate tracking separation, offers modal, and social links.
 */
const APP_CONFIG = Object.freeze({
  brand: {
    name: 'Digital Finance Hub',
    shortName: 'DFH',
    tagline: 'Smarter Financial Choices. Simpler Banking.',
    description: 'Explore digital banking services, payment solutions, credit products, financial guides, and smart savings options in one transparent destination.',
    canonicalUrl: 'https://digitalfinancehub.example.com/',
    basePath: '',
    copyrightHolder: 'Digital Finance Hub',
    startYear: 2026,
    contactEmail: 'hello@digitalfinancehub.example.com',
    contactNote: 'Informational inquiries only. We never request OTP, PIN, passwords, Aadhaar, PAN, or banking credentials.',
    illustrativeDataNotice: 'Product specifications, fee schedules, and sample metrics include illustrative or point-in-time details for comparison. Always verify current terms on official provider websites.'
  },

  theme: {
    deepNavy: '#102A43',
    royalBlue: '#2563EB',
    emerald: '#10B981',
    background: '#F8FAFC',
    cardBg: '#FFFFFF',
    textPrimary: '#172B4D',
    textSecondary: '#64748B',
    borderColor: '#E2E8F0',
    fontFamily: "'Inter', 'Manrope', system-ui, -apple-system, sans-serif"
  },

  navigation: [
    { id: 'nav-home', label: 'Home', route: '#/', icon: 'home' },
    { id: 'nav-explore', label: 'Explore Products', route: '#/explore', icon: 'layers' },
    { id: 'nav-articles', label: 'Articles', route: '#/articles', icon: 'book-open' },
    { id: 'nav-compare', label: 'Compare', route: '#/compare', icon: 'scale' },
    { id: 'nav-how', label: 'How It Works', route: '#/how-it-works', icon: 'compass' },
    { id: 'nav-trust', label: 'Trust Center', route: '#/trust-center', icon: 'shield-check' },
    { id: 'nav-contact', label: 'Contact', route: '#/contact', icon: 'mail' }
  ],

  productCategories: [
    { slug: 'all', label: 'All Products', shareId: null, description: 'Browse all listed digital banking, UPI, credit, savings, and gold products.' },
    { slug: 'instant-upi', label: 'Instant UPI', shareId: 'category-instant-upi', description: 'UPI payment apps, QR merchant tools, and instant bank-to-bank transfers.' },
    { slug: 'zero-balance-accounts', label: 'Zero-Balance Accounts', shareId: 'category-zero-balance-accounts', description: 'Digital savings and payments bank accounts with zero minimum balance variants.' },
    { slug: 'credit-cards', label: 'Credit Cards', shareId: 'category-credit-cards', description: 'Mobile-first and bank-issued credit cards with digital controls.' },
    { slug: 'credit-lines', label: 'Credit Lines', shareId: 'category-credit-lines', description: 'Digital personal credit facilities with transparent Key Fact Statements.' },
    { slug: 'smart-savings', label: 'Smart Savings', shareId: 'category-smart-savings', description: 'Savings accounts with monthly interest payouts and auto-sweep options.' },
    { slug: 'digital-gold', label: 'Digital Gold', shareId: 'category-digital-gold', description: 'Educational overview of fractional 24K digital gold vs regulated alternatives.' }
  ],

  articleCategories: [
    { slug: 'all', label: 'All Guides', shareId: null },
    { slug: 'digital-banking', label: 'Digital Banking', shareId: 'category-digital-banking' },
    { slug: 'payments-upi', label: 'Payments & UPI', shareId: 'category-payments-upi' },
    { slug: 'credit-cards', label: 'Credit & Credit Score', shareId: 'category-credit-cards' },
    { slug: 'smart-savings', label: 'Savings & Wealth', shareId: 'category-smart-savings' }
  ],

  footerLinks: {
    legal: [
      { label: 'Privacy Policy', route: '#/privacy-policy' },
      { label: 'Terms & Conditions', route: '#/terms-and-conditions' },
      { label: 'Disclaimer', route: '#/disclaimer' },
      { label: 'Editorial Policy', route: '#/editorial-policy' }
    ],
    resources: [
      { label: 'Explore All Products', route: '#/explore' },
      { label: 'Compare Products (Up to 3)', route: '#/compare' },
      { label: 'Financial Education Hub', route: '#/articles' },
      { label: 'Trust & Transparency Center', route: '#/trust-center' }
    ]
  },

  seo: {
    defaultTitle: 'Digital Finance Hub — Smarter Financial Choices. Simpler Banking.',
    defaultDescription: 'Compare digital banking accounts, UPI payment apps, credit products, and read transparent financial education guides.',
    defaultImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="%23102A43"/><text x="80" y="290" font-family="sans-serif" font-size="52" font-weight="bold" fill="white">Digital Finance Hub</text><text x="80" y="355" font-family="sans-serif" font-size="26" fill="%2310B981">Smarter Financial Choices. Simpler Banking.</text></svg>',
    twitterCard: 'summary_large_image',
    staticMetadataNote: 'Static hosting (GitHub Pages / Blogger) serves static HTML meta tags at initial load. Client-side JS updates document title, meta description, canonical link, and Open Graph tags for browser tabs and dynamic DOM inspection, but social crawlers that do not execute JS rely on static HTML or pre-rendered pages.'
  },

  share: {
    queryParam: 'share',
    affiliateParam: 'ref',
    campaignParam: 'utm_campaign',
    defaultCampaignId: 'dfh_organic_share',
    // Configure an approved affiliate/publisher ID if participating in a verified program; keep empty when inactive.
    approvedAffiliateId: '',
    // Per-product approved query param keys allowed when opening official provider links.
    allowedAffiliateKeys: ['ref', 'utm_source', 'utm_medium', 'utm_campaign'],
    localAnalyticsKey: 'dfh_share_stats_v1',
    localAnalyticsNotice: 'Share counts are stored locally in your browser (LocalStorage) on this device only and do not represent global platform analytics.'
  },

  offers: {
    enabled: true,
    timezone: 'Asia/Kolkata',
    oncePerDayKeyPrefix: 'dfh_offer_seen_',
    dismissedTodayKeyPrefix: 'dfh_offer_dismissed_today_',
    autoOpenDelayMs: 1400
  },

  comparison: {
    maxItems: 3,
    storageKey: 'dfh_compare_ids_v1'
  },

  social: {
    // Set non-empty valid http/https URLs to display; empty/invalid URLs are automatically hidden.
    facebook: 'https://www.facebook.com',
    instagram: 'https://www.instagram.com',
    youtube: 'https://www.youtube.com',
    telegram: 'https://t.me',
    whatsapp: 'https://www.whatsapp.com',
    x: 'https://x.com',
    linkedin: 'https://www.linkedin.com'
  },

  dataSources: {
    products: 'products.json',
    articles: 'articles.json',
    articleCategories: 'article-categories.json',
    authors: 'authors.json',
    offers: 'offers.json'
  }
});

