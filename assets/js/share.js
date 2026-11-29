
/**
 * DIGITAL FINANCE HUB - Centralized Permanent Share ID Engine
 * - Permanent IDs (never generated from array index, random numbers, or timestamps)
 * - Supports ?share=<id> and hash routes (#/product/<id>, #/article/<id>, #/offer/<id>, #/category/<slug>)
 * - Keeps Content Share ID strictly separated from Affiliate Tracking ID (?ref=...)
 * - Supports Web Share API, social targets, clipboard fallback, and device-local stats
 */
const DFH_SHARE = (() => {
  const VALID_TYPES = Object.freeze(['product', 'article', 'offer', 'category', 'guide']);

  function getBaseOriginUrl() {
    try {
      const loc = window.location;
      if (loc.protocol === 'http:' || loc.protocol === 'https:') {
        const cleanPath = loc.pathname || '/';
        return `${loc.origin}${cleanPath}`;
      }
    } catch (_) {}
    return APP_CONFIG.brand.canonicalUrl.replace(/\/+$/, '') + '/';
  }

  function inferContentTypeFromId(id) {
    const clean = String(id || '').trim().toLowerCase();
    if (!clean) return null;
    if (clean.startsWith('product-')) return 'product';
    if (clean.startsWith('article-')) return 'article';
    if (clean.startsWith('offer-')) return 'offer';
    if (clean.startsWith('category-')) return 'category';
    if (clean.startsWith('guide-')) return 'guide';
    return null;
  }

  function validateContentType(type) {
    return VALID_TYPES.includes(String(type || '').toLowerCase());
  }

  function buildShareUrl(contentId, options = {}) {
    const cleanId = String(contentId || '').trim();
    if (!cleanId) return getBaseOriginUrl();

    const base = getBaseOriginUrl();
    const url = new URL(base);
    url.searchParams.set(APP_CONFIG.share.queryParam, cleanId);

    // Strictly separate Affiliate Tracking ID: only attach when explicitly enabled & approved.
    if (options.includeAffiliate === true && APP_CONFIG.share.approvedAffiliateId) {
      url.searchParams.set(APP_CONFIG.share.affiliateParam, APP_CONFIG.share.approvedAffiliateId);
      if (options.campaignId) {
        url.searchParams.set(APP_CONFIG.share.campaignParam, String(options.campaignId));
      }
    }

    return url.toString();
  }

  function buildHashRouteForItem(item) {
    if (!item || !item.id) return '#/';
    if (item.contentType === 'product') return `#/product/${encodeURIComponent(item.id)}`;
    if (item.contentType === 'article') return `#/article/${encodeURIComponent(item.id)}`;
    if (item.contentType === 'offer') return `#/offer/${encodeURIComponent(item.id)}`;
    if (item.contentType === 'category') return `#/category/${encodeURIComponent(item.slug || item.id)}`;
    return '#/';
  }

  function extractShareRequestFromLocation() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const shareId = (params.get(APP_CONFIG.share.queryParam) || '').trim();
      const refId = (params.get(APP_CONFIG.share.affiliateParam) || '').trim();
      if (shareId) {
        return {
          shareId,
          refId,
          source: 'query'
        };
      }
      if (refId) {
        return {
          shareId: '',
          refId,
          source: 'query-ref-only'
        };
      }
    } catch (_) {}
    return null;
  }

  function resolveShareId(rawId) {
    const id = String(rawId || '').trim();
    if (!id) {
      return { valid: false, errorCode: 'EMPTY_ID', message: 'No Share ID was provided.', item: null, contentType: null };
    }

    const inferredType = inferContentTypeFromId(id);

    // 1. Check Products
    const product = DFH_DATA.getProductById(id);
    if (product) {
      if (product.shareEnabled === false) {
        return { valid: false, errorCode: 'SHARE_DISABLED', message: 'Sharing is disabled for this item.', item: null, contentType: 'product' };
      }
      return {
        valid: true,
        contentType: 'product',
        item: product,
        shareUrl: buildShareUrl(product.id),
        hashPath: buildHashRouteForItem(product)
      };
    }

    // 2. Check Articles (also acts as Financial Guides)
    const article = DFH_DATA.getArticleById(id);
    if (article) {
      if (article.shareEnabled === false) {
        return { valid: false, errorCode: 'SHARE_DISABLED', message: 'Sharing is disabled for this guide.', item: null, contentType: 'article' };
      }
      return {
        valid: true,
        contentType: 'article',
        item: article,
        shareUrl: buildShareUrl(article.id),
        hashPath: buildHashRouteForItem(article)
      };
    }

    // 3. Check Offers
    const offer = DFH_DATA.getOfferById(id);
    if (offer) {
      if (offer.shareEnabled === false) {
        return { valid: false, errorCode: 'SHARE_DISABLED', message: 'Sharing is disabled for this spotlight.', item: null, contentType: 'offer' };
      }
      return {
        valid: true,
        contentType: 'offer',
        item: offer,
        shareUrl: buildShareUrl(offer.id),
        hashPath: buildHashRouteForItem(offer)
      };
    }

    // 4. Check Categories (by category-<slug> or <slug>)
    const normalizedCatId = id.startsWith('category-') ? id : `category-${id}`;
    const category = DFH_DATA.getCategoryByShareId(normalizedCatId);
    if (category) {
      return {
        valid: true,
        contentType: 'category',
        item: category,
        shareUrl: buildShareUrl(category.id),
        hashPath: buildHashRouteForItem(category)
      };
    }

    return {
      valid: false,
      errorCode: 'NOT_FOUND',
      contentType: inferredType,
      item: null,
      message: `Share ID "${id}" does not match any active product, article, offer, or category.`
    };
  }

  function recordLocalShareStat(contentId, contentType, title, method) {
    try {
      const key = APP_CONFIG.share.localAnalyticsKey;
      const existing = JSON.parse(localStorage.getItem(key) || '{}');
      const totalClicks = (existing.totalClicks || 0) + 1;
      const methods = existing.methods || {};
      methods[method] = (methods[method] || 0) + 1;

      const items = existing.items || {};
      const prevItem = items[contentId] || { id: contentId, contentType, title, count: 0 };
      prevItem.count += 1;
      prevItem.title = title || prevItem.title;
      items[contentId] = prevItem;

      localStorage.setItem(key, JSON.stringify({
        totalClicks,
        methods,
        items,
        updatedAt: new Date().toISOString()
      }));
    } catch (_) {
      // Ignore storage quota or private mode errors
    }
  }

  function getLocalShareStats() {
    try {
      const raw = JSON.parse(localStorage.getItem(APP_CONFIG.share.localAnalyticsKey) || '{}');
      const itemsArr = Object.values(raw.items || {}).sort((a, b) => b.count - a.count);
      return {
        totalClicks: raw.totalClicks || 0,
        methods: raw.methods || {},
        topItems: itemsArr.slice(0, 5),
        notice: APP_CONFIG.share.localAnalyticsNotice
      };
    } catch (_) {
      return { totalClicks: 0, methods: {}, topItems: [], notice: APP_CONFIG.share.localAnalyticsNotice };
    }
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function buildSocialShareUrl(platform, shareUrl, title) {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(`${title} — ${APP_CONFIG.brand.name}`);

    switch (platform) {
      case 'whatsapp':
        return `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`;
      case 'telegram':
        return `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
      case 'facebook':
        return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
      case 'x':
        return `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`;
      case 'linkedin':
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
      default:
        return shareUrl;
    }
  }

  function appendApprovedAffiliateParams(officialUrl, product = null) {
    const safeBase = DFH_DATA.sanitizeExternalUrl(officialUrl);
    try {
      const url = new URL(safeBase);
      const allowed = new Set(APP_CONFIG.share.allowedAffiliateKeys || []);

      // Only apply provider-approved params explicitly listed on the product record
      if (product && product.affiliateParams && typeof product.affiliateParams === 'object') {
        Object.entries(product.affiliateParams).forEach(([k, v]) => {
          if (allowed.has(k) && v !== undefined && v !== null && String(v).trim() !== '') {
            url.searchParams.set(k, String(v).trim());
          }
        });
      }

      // If an approved global affiliate ID is configured and no explicit ref exists on product
      if (APP_CONFIG.share.approvedAffiliateId && !url.searchParams.has(APP_CONFIG.share.affiliateParam)) {
        url.searchParams.set(APP_CONFIG.share.affiliateParam, APP_CONFIG.share.approvedAffiliateId);
      }

      return url.toString();
    } catch (_) {
      return safeBase;
    }
  }

  async function triggerShare({ id, contentType = 'product', title = '', channel = 'copy', onToast = null }) {
    const resolved = resolveShareId(id);
    const shareUrl = resolved.valid ? resolved.shareUrl : buildShareUrl(id);
    const shareTitle = title || (resolved.item && (resolved.item.name || resolved.item.title)) || APP_CONFIG.brand.name;

    if (channel === 'native' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${shareTitle} on ${APP_CONFIG.brand.name}`,
          url: shareUrl
        });
        recordLocalShareStat(id, contentType, shareTitle, 'native');
        if (onToast) onToast('Shared using native device share sheet.', 'success');
        return { ok: true, url: shareUrl };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return { ok: false, aborted: true, url: shareUrl };
        }
        // Fall through to clipboard copy if native share fails
        channel = 'copy';
      }
    }

    if (channel === 'copy' || (channel === 'native' && !navigator.share)) {
      const copied = await copyToClipboard(shareUrl);
      recordLocalShareStat(id, contentType, shareTitle, 'copy');
      if (copied) {
        if (onToast) onToast(`Share link copied: ${shareUrl}`, 'success');
        return { ok: true, url: shareUrl };
      }
      if (onToast) onToast('Unable to copy link automatically. Please copy from the address bar.', 'error');
      return { ok: false, url: shareUrl };
    }

    const socialHref = buildSocialShareUrl(channel, shareUrl, shareTitle);
    recordLocalShareStat(id, contentType, shareTitle, channel);
    window.open(socialHref, '_blank', 'noopener,noreferrer');
    if (onToast) onToast(`Opened ${channel.toUpperCase()} share window.`, 'success');
    return { ok: true, url: shareUrl };
  }

  return {
    VALID_TYPES,
    getBaseOriginUrl,
    inferContentTypeFromId,
    validateContentType,
    buildShareUrl,
    buildHashRouteForItem,
    extractShareRequestFromLocation,
    resolveShareId,
    recordLocalShareStat,
    getLocalShareStats,
    copyToClipboard,
    buildSocialShareUrl,
    appendApprovedAffiliateParams,
    triggerShare
  };
})();
