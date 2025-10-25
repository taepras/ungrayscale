# UnGrayscale

Small Chrome extension to remove CSS grayscale filters (filter: grayscale(...)) from web pages and remember the setting between browser sessions.

Installation (Developer / Load unpacked):

1. Open chrome://extensions (or edge://extensions for Edge).
2. Enable "Developer mode".
3. Click "Load unpacked" and select the `ungrayscale` directory.

Usage:

- Click the UnGrayscale toolbar action to open the popup.
- Toggle the checkbox to enable/disable automatic removal of grayscale filters.
- The extension will remember your preference.

Notes and limitations:

- The content script attempts to remove only the grayscale(...) part of CSS filters and preserve other filter functions. It does this by inlining new filter values on elements that have a computed filter containing `grayscale`.
- If a page uses stylesheet rules that frequently change or uses SVG filters, behavior may vary. The extension uses a MutationObserver to react to DOM changes, but on very large pages this may be costly.
- Disabling the extension attempts to remove inline styles it set, but it cannot perfectly restore the original stylesheet's exact cascade in every case.

If you'd like, I can:

- Add per-site enable/disable settings.
- Add an icon and UI polish.
- Improve performance by scoping queries and throttling mutation handling.
