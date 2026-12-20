/**
 * Minimal progressive-enhancement client for the public site.
 * Phase 1 only wires the contact page's click-to-load map facade: nothing
 * touches Google until the visitor presses the load button, and no third-party
 * script runs on any page.
 */
function initMapFacade(): void {
  const facade = document.querySelector<HTMLElement>('[data-map-facade]');
  if (!facade) return;
  const openButton = facade.querySelector<HTMLButtonElement>('[data-map-open]');
  const frame = facade.querySelector<HTMLElement>('[data-map-frame]');
  const hint = facade.querySelector<HTMLElement>('[data-map-hint]');
  const loadedNote = facade.querySelector<HTMLElement>('[data-map-loaded-note]');
  const rawUrl = facade.getAttribute('data-map-url') ?? '';

  // Defence in depth: only an https Google Maps embed URL may ever be loaded.
  if (!/^https:\/\/(?:www\.)?google\.com\/maps\/embed\?[^\s"'<>]+$/.test(rawUrl)) {
    if (hint) hint.hidden = true;
    if (openButton) openButton.hidden = true;
    return;
  }

  openButton?.addEventListener('click', () => {
    if (!frame) return;
    const iframe = document.createElement('iframe');
    iframe.src = rawUrl;
    iframe.title = openButton.getAttribute('data-map-title') ?? 'Map preview';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.className = 'h-72 w-full rounded-xl border border-border';
    frame.replaceChildren(iframe);
    frame.className = 'overflow-hidden rounded-xl border border-border';
    if (openButton) openButton.hidden = true;
    if (hint) hint.hidden = true;
    if (loadedNote) loadedNote.classList.remove('hidden');
  });
}

function boot(): void {
  initMapFacade();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
