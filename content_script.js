// content_script.js
// Removes grayscale(...) from element filters by inlining a cleaned filter value.
// Observes DOM mutations and listens for enable/disable messages from the popup.

(function(){
  let enabled = true;
  let observer = null;

  function removeGrayscaleFromFilterString(filter) {
    if (!filter || filter === 'none') return filter || 'none';
    // Remove occurrences of grayscale(...) using a regex that handles nested whitespace
    // and optional percentages/decimals. Keep other filter functions.
    const cleaned = filter.replace(/\s*grayscale\([^\)]*\)\s*(,)?/g, (m, comma) => comma ? ',' : '');
    // normalize commas and whitespace
    const parts = cleaned.split(',').map(s => s.trim()).filter(Boolean);
    return parts.length ? parts.join(' ') : 'none';
  }

  function fixElement(el) {
    try {
      const computed = window.getComputedStyle(el).filter || '';
      if (computed.indexOf('grayscale') === -1) return;
      const newFilter = removeGrayscaleFromFilterString(computed);
      // Only set inline style if it actually differs from current inline style to reduce churn
      if (el.style && el.style.filter !== newFilter) {
        el.style.filter = newFilter;
        el.style.webkitFilter = newFilter;
      }
    } catch (e) {
      // some elements may throw (e.g., SVG in some contexts). ignore.
    }
  }

  function processAll() {
    // iterate a reasonable set. Querying every element on very large pages may be heavy,
    // but this is necessary to override CSS-based grayscale settings. We limit to elements
    // present at the time of running; a MutationObserver will handle additions.
    const elements = document.querySelectorAll('*');
    for (let i = 0; i < elements.length; i++) {
      fixElement(elements[i]);
    }
    // Also check documentElement and body
    if (document.documentElement) fixElement(document.documentElement);
    if (document.body) fixElement(document.body);
  }

  function setupObserver() {
    if (observer) return;
    observer = new MutationObserver((mutations) => {
      for (const mut of mutations) {
        if (mut.type === 'childList') {
          mut.addedNodes.forEach(node => {
            if (node.nodeType === 1) { // element
              fixElement(node);
              // also fix its descendants lazily
              try {
                node.querySelectorAll && node.querySelectorAll('*') && node.querySelectorAll('*').forEach(el => fixElement(el));
              } catch (e) {}
            }
          });
        } else if (mut.type === 'attributes' && mut.attributeName === 'style') {
          fixElement(mut.target);
        } else if (mut.type === 'attributes' && mut.attributeName === 'class') {
          fixElement(mut.target);
        }
      }
    });

    observer.observe(document.documentElement || document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style','class']
    });
  }

  function enable() {
    enabled = true;
    processAll();
    setupObserver();
  }

  function disable() {
    enabled = false;
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    // Remove inline fixes we applied by clearing inline filter styles if they were set to 'none' or don't contain grayscale.
    // We can't perfectly restore original CSS rules; so we only remove inline style.filter if it was set by us
    // to 'none' or doesn't contain grayscale (best-effort).
    const elements = document.querySelectorAll('*');
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      try {
        const inline = el.style && el.style.filter;
        if (inline) {
          // If inline style contains no grayscale, assume we set it and remove it to let page CSS apply.
          if (inline.indexOf('grayscale') === -1) {
            el.style.filter = '';
            el.style.webkitFilter = '';
          }
        }
      } catch (e) {}
    }
  }

  // Listen for messages from popup/background
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'set-enabled') {
      if (msg.enabled) enable(); else disable();
      sendResponse({ok: true});
    } else if (msg && msg.type === 'get-enabled') {
      sendResponse({enabled});
    }
    // keep listening
    return true;
  });

  // Initialize based on stored setting
  chrome.storage.local.get({enabled: true}, (items) => {
    enabled = !!items.enabled;
    if (enabled) enable();
  });

})();
