import { useEffect } from 'react';
import type { RefObject } from 'react';

/**
 * Stacked parallax scroll — shared by every page.
 *
 * Each direct <section> child of the given element pins to the top of the
 * viewport while the following section slides up OVER it, so the page reads as
 * anchored while its sections travel across it.
 *
 * The sticky offset is measured per section, because one fixed `top` cannot
 * serve both cases:
 *
 *   · section fits the viewport → `top: 0`; it pins as soon as it reaches the
 *     top of the screen.
 *   · section is TALLER than the viewport → `top: viewportHeight - height`
 *     (negative). It scrolls through normally and pins the moment its bottom
 *     edge meets the bottom of the screen. Without this, a tall sticky panel
 *     would pin its top at 0 and its own lower half would be unreachable.
 *
 * The negative offset is also what lets a section containing its own sticky
 * children (the card stack on the home page) take part: it has not reached its
 * pin point while those children are animating, so they resolve against the
 * viewport exactly as they would in normal flow.
 *
 * Section heights are only ever measured here, never set.
 */
export function useStackedSections(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const sections = Array.from(root.children).filter(
      (el): el is HTMLElement => el.tagName === 'SECTION'
    );
    if (!sections.length) return;

    const apply = () => {
      const vh = window.innerHeight;
      sections.forEach((section, i) => {
        const h = section.offsetHeight;
        section.style.top = h <= vh ? '0px' : `${Math.round(vh - h)}px`;
        // Later sections must paint above earlier ones, or a following section
        // would slide UNDER the pinned one instead of over it.
        section.style.zIndex = String(i + 1);
        section.classList.add('is-pinned');
      });
    };

    apply();

    const ro = new ResizeObserver(apply);
    sections.forEach(s => ro.observe(s));
    window.addEventListener('resize', apply);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', apply);
    };
  }, [rootRef]);
}

export default useStackedSections;
