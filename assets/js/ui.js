/**
 * DIGITAL FINANCE HUB - Shared UI Components, Icons, Breadcrumbs,
 * Share Bar, Toast Notifications, SEO/JSON-LD Updater, and Static Pages
 */
const DFH_UI = (() => {
  let toastTimeout = null;

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === 'className') {
        node.className = String(v);
      } else if (k === 'htmlFor') {
        node.htmlFor = String(v);
      } else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (k === 'checked' || k === 'disabled' || k === 'required') {
        if (v) node[k] = true;
      } else {
        node.setAttribute(k, String(v));
      }
    });

    const childArr = Array.isArray(children) ? children : [children];
    childArr.forEach((ch) => {
      if (ch === null || ch === undefined || ch === false) return;
      if (typeof ch === 'string' || typeof ch === 'number') {
        node.appendChild(document.createTextNode(String(ch)));
      } else if (ch instanceof Node) {
        node.appendChild(ch);
      }
    });

    return node;
  }

  function icon(name, size = 18) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-lucide', name);
    svg.classList.add('dfh-svg-icon');

    const pathsByIcon = {
      home: ['M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z'],
      layers: ['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'],
      'book-open': ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
      scale: ['M12 3v18', 'M5 7h14', 'M5 7l-3 7h6l-3-7z', 'M19 7l-3 7h6l-3-7z'],
      compass: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z'],
      'shield-check': ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
      mail: ['M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z', 'M22 6l-10 7L2 6'],
      search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M21 21l-4.35-4.35'],
      'search-x': ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M21 21l-4.35-4.35', 'M8.5 8.5l5 5', 'M13.5 8.5l-5 5'],
      'share-2': ['M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M8.59 13.51l6.83 3.98', 'M15.41 6.51l-6.82 3.98'],
      'external-link': ['M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', 'M15 3h6v6', 'M10 14L21 3'],
      info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 16v-4', 'M12 8h.01'],
      'alert-triangle': ['M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z', 'M12 9v4', 'M12 17h.01'],
      copy: ['M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
      check: ['M20 6L9 17l-5-5'],
      menu: ['M3 12h18', 'M3 6h18', 'M3 18h18'],
      globe: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
      camera: ['M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z', 'M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
      'play-circle': ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M10 8l6 4-6 4V8z'],
      send: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4 20-7z'],
      'message-circle': ['M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z'],
      briefcase: ['M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z', 'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16']
    };

    (pathsByIcon[name] || pathsByIcon.info).forEach((d) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });

    return svg;
  }

  function renderBulletList(items = [], className = 'dfh-list') {
    const lis = (items || []).map((txt) => el('li', {}, String(txt)));
    return el('ul', { className }, lis);
  }

  function renderBreadcrumb(crumbs = []) {
    const nodes = [];
    crumbs.forEach((c, idx) => {
      if (idx > 0) {
        nodes.push(el('span', { className: 'dfh-crumb-sep', 'aria-hidden': 'true' }, '/'));
      }
      if (c.href) {
        nodes.push(el('a', { href: c.href, className: 'dfh-crumb-link' }, c.label));
      } else {
        nodes.push(el('span', { className: 'dfh-crumb-current', 'aria-current': 'page' }, c.label));
      }
    });
    return el('nav', { className: 'dfh-breadcrumb', 'aria-label': 'Breadcrumb' }, nodes);
  }

  function renderShareBar({ id, contentType, title, shareUrl, onShare }) {
    const channels = [
      { key: 'native', label: navigator.share ? 'Share' : 'Copy Link' },
      { key: 'whatsapp', label: 'WhatsApp' },
      { key: 'telegram', label: 'Telegram' },
      { key: 'facebook', label: 'Facebook' },
      { key: 'x', label: 'X' },
      { key: 'linkedin', label: 'LinkedIn' },
      { key: 'copy', label: 'Copy URL' }
    ];

    const buttons = channels.map((ch) => {
      const btn = el('button', {
        type: 'button',
        className: 'dfh-share-chip',
        'data-share-channel': ch.key
      }, ch.label);
      btn.addEventListener('click', () => {
        if (onShare) {
          onShare({ id, contentType, title, channel: ch.key });
        }
      });
      return btn;
    });

    const urlBox = el('div', { className: 'dfh-share-url-row' }, [
      el('span', { className: 'dfh-share-id-tag' }, `Share ID: ${id}`),
      el('code', { className: 'dfh-share-url-code' }, shareUrl)
    ]);

    return el('div', { className: 'dfh-share-panel' }, [
      el('div', { className: 'dfh-share-panel-head' }, [
        el('strong', {}, 'Share This Content'),
        el('span', { className: 'dfh-text-xs dfh-text-secondary' }, 'Permanent Share ID Link')
      ]),
      el('div', { className: 'dfh-share-chips' }, buttons),
      urlBox
    ]);
  }

  function showToast(message, type = 'info') {
    let host = document.getElementById('dfh-toast-host');
    if (!host) {
      host = el('div', { id: 'dfh-toast-host', className: 'dfh-toast-host', 'aria-live': 'polite' });
      document.body.appendChild(host);
    }
    host.textContent = '';
    const toast = el('div', { className: `dfh-toast dfh-toast-${type}` }, [
      el('span', {}, String(message))
    ]);
    host.appendChild(toast);

    if (toastTimeout) window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function lockBodyScroll() {
    document.body.classList.add('dfh-scroll-locked');
  }

  function unlockBodyScroll() {
    document.body.classList.remove('dfh-scroll-locked');
  }

  function setMetaTag(attrName, attrValue, content) {
    let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attrName, attrValue);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', String(content));
  }

  function updateSeoMetadata({ title, description, canonicalUrl, image, ogType = 'website', jsonLd = null }) {
    const finalTitle = title || APP_CONFIG.seo.defaultTitle;
    const finalDesc = description || APP_CONFIG.seo.defaultDescription;
    const finalCanonical = canonicalUrl || APP_CONFIG.brand.canonicalUrl;
    const finalImage = image || APP_CONFIG.seo.defaultImage;

    document.title = finalTitle;
    setMetaTag('name', 'description', finalDesc);
    setMetaTag('property', 'og:title', finalTitle);
    setMetaTag('property', 'og:description', finalDesc);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:url', finalCanonical);
    setMetaTag('property', 'og:image', finalImage);
    setMetaTag('name', 'twitter:card', APP_CONFIG.seo.twitterCard);
    setMetaTag('name', 'twitter:title', finalTitle);
    setMetaTag('name', 'twitter:description', finalDesc);

    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', finalCanonical);

    let ldScript = document.getElementById('dfh-jsonld-dynamic');
    if (jsonLd) {
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.id = 'dfh-jsonld-dynamic';
        ldScript.type = 'application/ld+json';
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = JSON.stringify(jsonLd);
    } else if (ldScript) {
      ldScript.remove();
    }
  }

  function renderHowItWorksPage() {
    return el('section', { className: 'dfh-section dfh-container' }, [
      renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'How It Works', href: null }]),
      el('h1', { className: 'dfh-h1' }, 'How Digital Finance Hub Works'),
      el('p', { className: 'dfh-lead dfh-mt-xs' }, 'A clear three-step discovery workflow designed to help you research options before visiting an official provider.'),
      el('div', { className: 'dfh-grid-3 dfh-mt-lg' }, [
        el('div', { className: 'dfh-card dfh-pad-lg' }, [
          el('span', { className: 'dfh-step-num' }, '01'),
          el('h2', { className: 'dfh-h3 dfh-mt-sm' }, 'Compare & Choose'),
          el('p', { className: 'dfh-mt-xs dfh-text-secondary' }, 'Filter digital banking accounts, UPI apps, credit cards, credit lines, savings options, and educational guides side-by-side.')
        ]),
        el('div', { className: 'dfh-card dfh-pad-lg' }, [
          el('span', { className: 'dfh-step-num' }, '02'),
          el('h2', { className: 'dfh-h3 dfh-mt-sm' }, 'Verify on Official Portal'),
          el('p', { className: 'dfh-mt-xs dfh-text-secondary' }, 'Follow the official provider link to review live fee schedules, interest slabs, eligibility rules, and Key Fact Statements (KFS).')
        ]),
        el('div', { className: 'dfh-card dfh-pad-lg' }, [
          el('span', { className: 'dfh-step-num' }, '03'),
          el('h2', { className: 'dfh-h3 dfh-mt-sm' }, 'Activate Service'),
          el('p', { className: 'dfh-mt-xs dfh-text-secondary' }, 'Complete KYC, onboarding, and activation directly with the regulated bank, NBFC, or service provider.')
        ])
      ]),
      el('div', { className: 'dfh-callout dfh-callout-warn dfh-mt-lg' }, [
        icon('alert-triangle', 18),
        el('p', {}, 'Important Platform Boundary: Digital Finance Hub is an informational discovery and educational portal. It does NOT open bank accounts, issue credit cards or loans, or process financial payments.')
      ])
    ]);
  }

  function renderTrustCenterPage() {
    const localStats = DFH_SHARE.getLocalShareStats();
    const faqData = [
      ['What is this platform?', 'Digital Finance Hub is an independent digital finance discovery directory, product comparison tool, and financial education magazine.'],
      ['Is this a bank?', 'No. We are not a bank, NBFC, deposit insurer, or payment system operator. Regulated services are offered solely by their respective licensed providers.'],
      ['Are ratings real?', 'We do not publish fabricated star ratings or fake customer review scores. Illustrative and point-in-time details are labeled transparently.'],
      ['How do official links work?', 'Official provider links open external websites in a new tab with rel="noopener noreferrer" so you can verify current terms directly from the source.'],
      ['Does the platform collect banking information?', 'No. We never ask for or collect Aadhaar, PAN, OTP, PIN, passwords, or bank account credentials.'],
      ['Is financial information guaranteed current?', 'Banking interest slabs, fee schedules, and promotional terms change frequently. Always verify live terms on the official provider portal before deciding.'],
      ['How can users contact the website?', `You can reach us via our Contact page or at ${APP_CONFIG.brand.contactEmail} for general informational feedback.`]
    ];

    const faqNodes = faqData.map(([q, a]) =>
      el('details', { className: 'dfh-faq-item' }, [
        el('summary', { className: 'dfh-faq-q' }, q),
        el('p', { className: 'dfh-faq-a' }, a)
      ])
    );

    return el('section', { className: 'dfh-section dfh-container' }, [
      renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Trust Center', href: null }]),
      el('h1', { className: 'dfh-h1' }, 'Trust & Transparency Center'),
      el('p', { className: 'dfh-lead dfh-mt-xs' }, 'Our standards for independent discovery, privacy protection, editorial clarity, and transparent disclosures.'),

      el('div', { className: 'dfh-grid-3 dfh-mt-lg' }, [
        el('div', { className: 'dfh-card dfh-pad-md' }, [
          el('h2', { className: 'dfh-h3' }, 'Independent Financial Discovery'),
          el('p', { className: 'dfh-mt-xs dfh-text-sm dfh-text-secondary' }, 'Structured comparison across categories without claiming bank or regulatory status.')
        ]),
        el('div', { className: 'dfh-card dfh-pad-md' }, [
          el('h2', { className: 'dfh-h3' }, 'Official Provider Redirects'),
          el('p', { className: 'dfh-mt-xs dfh-text-sm dfh-text-secondary' }, 'Applications and account activations occur exclusively on official provider domains.')
        ]),
        el('div', { className: 'dfh-card dfh-pad-md' }, [
          el('h2', { className: 'dfh-h3' }, 'Transparent Product Information'),
          el('p', { className: 'dfh-mt-xs dfh-text-sm dfh-text-secondary' }, 'Highlights eligibility factors, fees/charges disclosures, and pros/considerations clearly.')
        ]),
        el('div', { className: 'dfh-card dfh-pad-md' }, [
          el('h2', { className: 'dfh-h3' }, 'User Privacy Protection'),
          el('p', { className: 'dfh-mt-xs dfh-text-sm dfh-text-secondary' }, 'Zero collection of Aadhaar, PAN, OTP, PIN, passwords, or banking credentials.')
        ]),
        el('div', { className: 'dfh-card dfh-pad-md' }, [
          el('h2', { className: 'dfh-h3' }, 'Editorial Independence'),
          el('p', { className: 'dfh-mt-xs dfh-text-sm dfh-text-secondary' }, 'Educational guides focus on consumer literacy, risks, and regulatory mechanics.')
        ]),
        el('div', { className: 'dfh-card dfh-pad-md' }, [
          el('h2', { className: 'dfh-h3' }, 'Responsible Financial Education'),
          el('p', { className: 'dfh-mt-xs dfh-text-sm dfh-text-secondary' }, 'Designed for informed self-research rather than high-pressure financial solicitation.')
        ])
      ]),

      el('div', { className: 'dfh-card dfh-pad-lg dfh-mt-lg' }, [
        el('h2', { className: 'dfh-h3' }, 'Disclosures & Metadata Limitations'),
        renderBulletList([
          `Sample & Illustrative Data Disclosure: ${APP_CONFIG.brand.illustrativeDataNotice}`,
          `External Link Disclosure: Clicking external provider links leaves ${APP_CONFIG.brand.name} and subjects you to third-party privacy policies and terms.`,
          `Financial Limitations: Content is educational and informational only; we do not provide personalized financial, legal, or tax advice.`,
          `Share Preview Metadata Note: ${APP_CONFIG.seo.staticMetadataNote}`,
          `Device-Local Share Counter: ${localStats.totalClicks} share action(s) recorded locally on this browser. ${localStats.notice}`
        ])
      ]),

      el('div', { className: 'dfh-mt-xl' }, [
        el('h2', { className: 'dfh-h2 dfh-mb-md' }, 'Frequently Asked Questions'),
        el('div', { className: 'dfh-faq-group' }, faqNodes)
      ])
    ]);
  }

  function renderContactPage() {
    const statusBox = el('div', { className: 'dfh-mt-md', 'aria-live': 'polite' });

    const form = el('form', { className: 'dfh-card dfh-pad-lg dfh-mt-md', novalidate: true }, [
      el('h2', { className: 'dfh-h3' }, 'Send an Informational Inquiry'),
      el('p', { className: 'dfh-text-xs dfh-text-secondary dfh-mt-xs' }, APP_CONFIG.brand.contactNote),
      el('div', { className: 'dfh-form-group dfh-mt-md' }, [
        el('label', { htmlFor: 'dfh-contact-name', className: 'dfh-label' }, 'Your Name'),
        el('input', { id: 'dfh-contact-name', type: 'text', required: true, className: 'dfh-input', placeholder: 'Enter your name' })
      ]),
      el('div', { className: 'dfh-form-group dfh-mt-md' }, [
        el('label', { htmlFor: 'dfh-contact-email', className: 'dfh-label' }, 'Email Address'),
        el('input', { id: 'dfh-contact-email', type: 'email', required: true, className: 'dfh-input', placeholder: 'you@example.com' })
      ]),
      el('div', { className: 'dfh-form-group dfh-mt-md' }, [
        el('label', { htmlFor: 'dfh-contact-msg', className: 'dfh-label' }, 'Message'),
        el('textarea', { id: 'dfh-contact-msg', rows: '4', required: true, className: 'dfh-input', placeholder: 'Ask a general question about a guide or listing (do not include sensitive IDs or banking details)' })
      ]),
      el('button', { type: 'submit', className: 'dfh-btn dfh-btn-primary dfh-mt-md' }, 'Prepare Inquiry Summary'),
      statusBox
    ]);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = (document.getElementById('dfh-contact-name')?.value || '').trim();
      const emailVal = (document.getElementById('dfh-contact-email')?.value || '').trim();
      const msgVal = (document.getElementById('dfh-contact-msg')?.value || '').trim();

      statusBox.textContent = '';
      if (!nameVal || !emailVal || !msgVal) {
        statusBox.appendChild(
          el('div', { className: 'dfh-callout dfh-callout-warn' }, [
            icon('alert-triangle', 18),
            el('p', {}, 'Please complete your name, email address, and message before submitting.')
          ])
        );
        return;
      }

      statusBox.appendChild(
        el('div', { className: 'dfh-callout dfh-callout-emerald' }, [
          el('h4', {}, 'Static Site Notice — Inquiry Prepared Locally'),
          el('p', {}, `Because this static portal operates without a backend server, messages are not transmitted automatically. You may email ${APP_CONFIG.brand.contactEmail} directly regarding your inquiry.`)
        ])
      );
    });

    return el('section', { className: 'dfh-section dfh-container' }, [
      renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: 'Contact', href: null }]),
      el('h1', { className: 'dfh-h1' }, 'Contact Us'),
      el('p', { className: 'dfh-lead dfh-mt-xs' }, `General inquiries & editorial feedback: ${APP_CONFIG.brand.contactEmail}`),
      form
    ]);
  }

  function renderLegalPage(pageKey) {
    const titles = {
      'privacy-policy': 'Privacy Policy',
      'terms-and-conditions': 'Terms & Conditions',
      'disclaimer': 'Financial & Informational Disclaimer',
      'editorial-policy': 'Editorial & Disclosure Policy'
    };
    const title = titles[pageKey] || 'Legal Information';

    return el('section', { className: 'dfh-section dfh-container' }, [
      renderBreadcrumb([{ label: 'Home', href: '#/' }, { label: title, href: null }]),
      el('div', { className: 'dfh-card dfh-pad-lg' }, [
        el('h1', { className: 'dfh-h1' }, title),
        el('p', { className: 'dfh-article-p dfh-mt-md' }, `${APP_CONFIG.brand.name} operates as a client-side informational and educational discovery website. We do not operate a backend database or collect sensitive personal identifiers such as Aadhaar, PAN, OTP, PIN, passwords, or banking login details.`),
        el('p', { className: 'dfh-article-p' }, 'Browser LocalStorage is used strictly for client-side convenience features such as product comparison selection (up to 3 items), daily spotlight modal preferences, and device-local share counters.'),
        el('p', { className: 'dfh-article-p' }, APP_CONFIG.brand.illustrativeDataNotice),
        el('p', { className: 'dfh-article-p' }, 'All third-party brand names, trademarks, and official provider links belong to their respective owners. Always review official terms, Key Fact Statements (KFS), and schedules of charges directly on the provider website.')
      ])
    ]);
  }

  function renderShareErrorPage(shareId, message) {
    return el('section', { className: 'dfh-section dfh-container' }, [
      el('div', { className: 'dfh-card dfh-pad-lg dfh-empty-state' }, [
        el('h1', { className: 'dfh-h2' }, 'Shared Content Not Found'),
        el('p', { className: 'dfh-mt-xs' }, message || `The Share ID "${shareId || ''}" could not be resolved.`),
        el('div', { className: 'dfh-row-gap dfh-mt-md' }, [
          el('a', { href: '#/explore', className: 'dfh-btn dfh-btn-primary' }, 'Explore All Products'),
          el('a', { href: '#/articles', className: 'dfh-btn dfh-btn-outline' }, 'Browse Financial Guides'),
          el('a', { href: '#/', className: 'dfh-btn dfh-btn-ghost' }, 'Return Home')
        ])
      ])
    ]);
  }

  return {
    el,
    icon,
    renderBulletList,
    renderBreadcrumb,
    renderShareBar,
    showToast,
    lockBodyScroll,
    unlockBodyScroll,
    updateSeoMetadata,
    renderHowItWorksPage,
    renderTrustCenterPage,
    renderContactPage,
    renderLegalPage,
    renderShareErrorPage
  };
})();

