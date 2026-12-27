// Loaded in this WebView only. The native side receives a readiness flag, never page data.
(() => {
  if (document.readyState === 'loading') return false;
  const launch = document.querySelector('#ha-launch-screen, #ha-init-skeleton');
  if (launch && launch.getClientRects().length) {
    // Preserve HA's recovery buttons if the server takes unusually long to start.
    for (const logo of launch.querySelectorAll('.ha-lockup, .ha-logo, .ohf-logo, svg')) {
      logo.style.visibility = 'hidden';
    }
    return !!launch.querySelector('button');
  }

  const findCard = root => {
    const direct = root.querySelector('oriel-shell');
    if (direct && direct.shadowRoot && direct.shadowRoot.getElementById('wrap')
        && !direct._idleInEditor?.() && direct.getClientRects().length) return direct;
    for (const el of root.querySelectorAll('*')) {
      if (!el.shadowRoot || el.localName === 'oriel-shell') continue;
      const card = findCard(el.shadowRoot);
      if (card) return card;
    }
  };

  function fit(card) {
    if (card.shadowRoot.getElementById('bluzltronic-display')) return;
    const styles = [];
    function apply(root, css) {
      const style = document.createElement('style');
      style.id = 'bluzltronic-display';
      style.textContent = css;
      root.appendChild(style);
      styles.push(style);
    }
    // Use the dashboard's own kiosk targets for HA's header and drawer.
    for (const [root, css] of card._fsTargets?.() || []) apply(root, css);
    apply(card.shadowRoot, `
      :host{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;
        margin:0!important;padding:0!important;border:0!important;z-index:1}
      #wrap.phone #tabs{bottom:calc(env(safe-area-inset-bottom,0px) + 5px)!important}
      #wrap.phone{--tb:calc(env(safe-area-inset-bottom,0px) + 81px)}
      #wrap.phone #hdr{padding-top:calc(env(safe-area-inset-top,0px) + 14px)}
    `);
    // Auto layout normally switches to a fixed tablet canvas at 700 px.
    // Keep phones responsive after a rotation and respect a forced tablet layout.
    const original = card._isPhone;
    if (original) {
      card._isPhone = function(width) {
        const ratio = innerWidth / innerHeight;
        const mobile = Math.min(innerWidth, innerHeight) < 600 || ratio < 1280/800 || ratio > 1700/800;
        return original.call(this, mobile ? Math.min(width, 599) : width);
      };
    }
    card._fit?.();
    // Return the header and drawer when the user leaves this dashboard inside HA.
    const observer = new MutationObserver(() => {
      if (card.isConnected) return;
      observer.disconnect();
      for (const style of styles) style.remove();
      if (original) card._isPhone = original;
    });
    for (let n = card; n; n = n.parentNode || n.host) {
      if (n.parentNode) observer.observe(n.parentNode, { childList: true });
    }
  }

  // The card module can arrive after Home Assistant finishes booting.
  function locate(attempt) {
    const ha = document.querySelector('home-assistant');
    const card = ha?.shadowRoot ? findCard(ha.shadowRoot) : document.querySelector('oriel-shell');
    if (card?.shadowRoot?.getElementById('wrap') && !card._idleInEditor?.()) fit(card);
    else if ((ha || card) && attempt < 36) setTimeout(() => locate(attempt + 1), 300);
  }
  locate(0);
  return true;
})()
