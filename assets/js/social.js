/**
 * DIGITAL FINANCE HUB - Social Links Renderer
 * Validates configured profiles, hides missing or non-HTTP/HTTPS entries,
 * and enforces rel="noopener noreferrer" on external links.
 */
const DFH_SOCIAL = (() => {
  const PLATFORMS = [
    { key: 'facebook', label: 'Facebook', icon: 'globe' },
    { key: 'instagram', label: 'Instagram', icon: 'camera' },
    { key: 'youtube', label: 'YouTube', icon: 'play-circle' },
    { key: 'telegram', label: 'Telegram', icon: 'send' },
    { key: 'whatsapp', label: 'WhatsApp', icon: 'message-circle' },
    { key: 'x', label: 'X', icon: 'share-2' },
    { key: 'linkedin', label: 'LinkedIn', icon: 'briefcase' }
  ];

  function getValidProfiles() {
    const cfg = APP_CONFIG.social || {};
    return PLATFORMS
      .map((p) => {
        const rawUrl = String(cfg[p.key] || '').trim();
        if (!rawUrl) return null;
        try {
          const parsed = new URL(rawUrl);
          if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
          return { ...p, url: parsed.href };
        } catch (_) {
          return null;
        }
      })
      .filter(Boolean);
  }

  function renderSocialLinks(compact = false) {
    const valid = getValidProfiles();
    if (!valid.length) return DFH_UI.el('span', {});

    const container = DFH_UI.el('div', {
      className: compact ? 'dfh-social-compact' : 'dfh-social-list',
      'aria-label': 'Social Media Profiles'
    });

    valid.forEach((item) => {
      const link = DFH_UI.el('a', {
        href: item.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        className: compact ? 'dfh-social-icon-btn' : 'dfh-social-pill',
        'aria-label': item.label,
        title: item.label
      }, [
        DFH_UI.icon(item.icon, compact ? 15 : 16),
        !compact ? DFH_UI.el('span', {}, item.label) : null
      ].filter(Boolean));
      container.appendChild(link);
    });

    return container;
  }

  return {
    getValidProfiles,
    renderSocialLinks
  };
})();

