/**
 * DIGITAL FINANCE HUB - Hash & Share URL Router
 * Supports hash routes (#/, #/explore, #/product/<id>, #/article/<id>,
 * #/offer/<id>, #/category/<slug>, #/compare, #/how-it-works,
 * #/trust-center, #/contact, #/search, and legal routes)
 * plus automatic resolution of ?share=<id> URLs without losing browser history.
 */
const DFH_ROUTER = (() => {
  let currentRoute = { name: 'home', params: {}, query: {} };
  let onRouteChangeCallback = null;

  function parseHash(hashStr) {
    const raw = String(hashStr || '').replace(/^#/, '') || '/';
    const [pathPart, queryPart] = raw.split('?');
    const cleanPath = (pathPart || '/').replace(/\/+$/, '') || '/';
    const segments = cleanPath.split('/').filter(Boolean);

    const query = {};
    if (queryPart) {
      const sp = new URLSearchParams(queryPart);
      sp.forEach((v, k) => {
        query[k] = v;
      });
    }

    if (segments.length === 0) {
      return { name: 'home', params: {}, query, rawHash: `#${raw.startsWith('/') ? raw : '/' + raw}` };
    }

    const head = segments[0].toLowerCase();

    if (head === 'explore') {
      return {
        name: 'explore',
        params: { category: segments[1] || query.category || 'all' },
        query,
        rawHash: `#/explore${segments[1] ? '/' + segments[1] : ''}`
      };
    }

    if (head === 'product' && segments[1]) {
      return {
        name: 'product',
        params: { id: decodeURIComponent(segments[1]) },
        query,
        rawHash: `#/product/${segments[1]}`
      };
    }

    if (head === 'articles') {
      return {
        name: 'articles',
        params: { category: segments[1] || query.category || 'all' },
        query,
        rawHash: `#/articles${segments[1] ? '/' + segments[1] : ''}`
      };
    }

    if (head === 'article' && segments[1]) {
      return {
        name: 'article',
        params: { id: decodeURIComponent(segments[1]) },
        query,
        rawHash: `#/article/${segments[1]}`
      };
    }

    if (head === 'offer' && segments[1]) {
      return {
        name: 'offer',
        params: { id: decodeURIComponent(segments[1]) },
        query,
        rawHash: `#/offer/${segments[1]}`
      };
    }

    if (head === 'category' && segments[1]) {
      return {
        name: 'category',
        params: { slug: decodeURIComponent(segments[1]) },
        query,
        rawHash: `#/category/${segments[1]}`
      };
    }

    if (head === 'compare') {
      return {
        name: 'compare',
        params: { ids: query.ids || '' },
        query,
        rawHash: '#/compare'
      };
    }

    if (head === 'search') {
      return {
        name: 'search',
        params: { q: query.q || '' },
        query,
        rawHash: `#/search${query.q ? '?q=' + encodeURIComponent(query.q) : ''}`
      };
    }

    const staticPages = new Set([
      'how-it-works',
      'trust-center',
      'contact',
      'privacy-policy',
      'terms-and-conditions',
      'disclaimer',
      'editorial-policy'
    ]);

    if (staticPages.has(head)) {
      return { name: head, params: {}, query, rawHash: `#/${head}` };
    }

    return { name: 'not-found', params: { path: cleanPath }, query, rawHash: `#${cleanPath}` };
  }

  function navigate(hashTarget, options = {}) {
    const normalized = hashTarget.startsWith('#') ? hashTarget : `#${hashTarget}`;
    if (options.replace) {
      window.location.replace(normalized);
    } else if (window.location.hash !== normalized) {
      window.location.hash = normalized;
    } else {
      handleLocationChange();
    }
  }

  function syncCleanShareUrl(shareId) {
    try {
      if (!window.history || typeof window.history.replaceState !== 'function') return;
      const u = new URL(window.location.href);
      u.searchParams.set(APP_CONFIG.share.queryParam, shareId);
      window.history.replaceState(window.history.state, '', u.toString());
    } catch (_) {}
  }

  function resolveInitialShareIfPresent() {
    const req = DFH_SHARE.extractShareRequestFromLocation();
    if (!req || !req.shareId) return null;

    const resolved = DFH_SHARE.resolveShareId(req.shareId);
    if (resolved.valid && resolved.item) {
      if (resolved.contentType === 'product') {
        return { name: 'product', params: { id: resolved.item.id }, shareId: resolved.item.id, resolved };
      }
      if (resolved.contentType === 'article') {
        return { name: 'article', params: { id: resolved.item.id }, shareId: resolved.item.id, resolved };
      }
      if (resolved.contentType === 'offer') {
        return { name: 'offer', params: { id: resolved.item.id }, shareId: resolved.item.id, resolved };
      }
      if (resolved.contentType === 'category') {
        return { name: 'category', params: { slug: resolved.item.slug }, shareId: resolved.item.id, resolved };
      }
    }

    return {
      name: 'share-error',
      params: { shareId: req.shareId, error: resolved.message || 'Invalid Share ID.' },
      shareId: req.shareId,
      resolved
    };
  }

  function handleLocationChange(isInitial = false) {
    if (isInitial) {
      const shareRoute = resolveInitialShareIfPresent();
      if (shareRoute) {
        currentRoute = shareRoute;
        if (onRouteChangeCallback) onRouteChangeCallback(currentRoute);
        return;
      }
    }

    currentRoute = parseHash(window.location.hash);
    if (onRouteChangeCallback) {
      onRouteChangeCallback(currentRoute);
    }
  }

  function init(callback) {
    onRouteChangeCallback = callback;
    window.addEventListener('hashchange', () => handleLocationChange(false));
    handleLocationChange(true);
  }

  function getCurrentRoute() {
    return currentRoute;
  }

  return {
    init,
    navigate,
    parseHash,
    getCurrentRoute,
    syncCleanShareUrl
  };
})();

