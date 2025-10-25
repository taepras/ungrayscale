// Background service worker. Keeps simple messaging helper if needed in the future.
// Currently not required for core functionality but present for MV3.

// Keep alive for potential future features.

chrome.runtime.onInstalled.addListener(() => {
  // initialize stored enabled flag if missing
  chrome.storage.local.get({enabled: true}, (items) => {
    if (typeof items.enabled === 'undefined') {
      chrome.storage.local.set({enabled: true});
    }
  });
});
