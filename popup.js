// popup.js
// Controls the enabled setting and notifies tabs to apply/remove fixes.

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggle');
  const status = document.getElementById('status');

  function updateStatus(enabled) {
    status.textContent = enabled ? 'UnGrayscale is active on pages' : 'UnGrayscale is disabled';
    toggle.checked = !!enabled;
  }

  // Load stored setting
  chrome.storage.local.get({enabled: true}, (items) => {
    updateStatus(items.enabled);
  });

  toggle.addEventListener('change', async () => {
    const enabled = toggle.checked;
    // persist
    chrome.storage.local.set({enabled});
    updateStatus(enabled);

    // notify all tabs so content scripts can enable/disable immediately
    chrome.tabs.query({}, (tabs) => {
      for (const t of tabs) {
        // Only send to tabs that have a tab.id
        if (!t.id) continue;
        chrome.tabs.sendMessage(t.id, {type: 'set-enabled', enabled}, (resp) => {
          // ignore errors (e.g., no content script in that tab)
          // clearing chrome.runtime.lastError if present is optional
        });
      }
    });
  });
});
