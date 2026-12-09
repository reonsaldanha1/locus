/**
 * Immediately resets scroll position to the top-left (0, 0) on the window,
 * document root, and any scrollable container elements without smooth-scroll delay.
 */
export function resetScrollToTop(): void {
  if (typeof window === 'undefined') return;

  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  if (typeof document !== 'undefined') {
    document.documentElement.scrollTo?.({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.documentElement.scrollLeft = 0;

    if (document.body) {
      document.body.scrollTop = 0;
      document.body.scrollLeft = 0;
    }

    const scrollableContainers = document.querySelectorAll<HTMLElement>(
      'main, [data-scroll-container], .overflow-y-auto, .overflow-auto, .overflow-y-scroll, .overflow-scroll',
    );
    scrollableContainers.forEach((el) => {
      el.scrollTo?.({ top: 0, left: 0, behavior: 'instant' });
      el.scrollTop = 0;
      el.scrollLeft = 0;
    });
  }
}
