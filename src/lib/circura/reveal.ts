// Scroll reveals for browsers without CSS view timelines (Firefox, older Safari). Where `animation-timeline: view()`
// works, styles.css runs the same rise on the scroll position itself and this does nothing.
export const REVEAL_SELECTOR = '#shop h2, #shop .search, #shop .pills, #shop .pcard, .statement .lists > div, .closing__cta > *, .footer__cols > div';

export function setupReveals(root: ParentNode = document): () => void {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return () => {};
  if (CSS.supports('animation-timeline: view()')) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const els = [...root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)].filter(el => !el.classList.contains('is-in'));
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px' });
  els.forEach(el => { el.classList.add('reveal'); io.observe(el); });
  return () => io.disconnect();
}
