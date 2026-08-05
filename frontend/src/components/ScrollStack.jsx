import { useEffect, useRef, useCallback } from 'react';
import './ScrollStack.css';

/**
 * ScrollStack — sticky card stack.
 *
 * Progress is derived from cached LAYOUT offsets + window.scrollY, never from
 * getBoundingClientRect() of the cards themselves. That matters: these cards
 * are position:sticky, so their measured rect is their *pinned* position, which
 * is itself a function of scroll. Feeding that back into a per-frame transform
 * creates a measure→transform→measure loop that oscillates by a pixel or two —
 * the slight up/down jitter at the end of the stack. Layout offsets are
 * scroll-independent, so the maths is stable.
 */

/**
 * The sticky element and the transformed element are deliberately SEPARATE.
 * Applying a transform to a position:sticky box makes it its own containing
 * block and browsers re-resolve the sticky constraint against the transformed
 * geometry — that is the residual up/down shimmer at the end of the stack.
 * The outer div stays sticky and untransformed; the inner div carries scale.
 */
export const ScrollStackItem = ({ children, itemClassName = '' }) => (
  <div className="scroll-stack-card">
    <div className={`scroll-stack-card-inner ${itemClassName}`.trim()}>{children}</div>
  </div>
);

/** Absolute document offset of an element (layout position, ignores sticky). */
const getOffsetTop = el => {
  let top = 0;
  let node = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return top;
};

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

const ScrollStack = ({
  children,
  className = '',
  itemDistance = 90,
  itemScale = 0.035,
  itemStackDistance = 26,
  stackPosition = '16%',
  baseScale = 0.88,
  blurAmount = 0,
  onStackComplete,
}) => {
  const containerRef = useRef(null);
  const cardsRef = useRef([]);
  const innersRef = useRef([]);
  const offsetsRef = useRef([]);
  const lastWriteRef = useRef([]);
  const tickingRef = useRef(false);
  const completedRef = useRef(false);

  const parsePercent = (v, vh) =>
    typeof v === 'string' && v.includes('%') ? (parseFloat(v) / 100) * vh : parseFloat(v);

  const update = useCallback(() => {
    tickingRef.current = false;
    const cards = cardsRef.current;
    const inners = innersRef.current;
    const offsets = offsetsRef.current;
    if (!cards.length || offsets.length !== cards.length) return;

    const vh = window.innerHeight;
    const scrollY = window.scrollY;
    const stackTop = parsePercent(stackPosition, vh);

    // Viewport-relative top each card *would* have with no sticky applied.
    const naturalTop = i => offsets[i] - scrollY;
    const stickyTop = i => stackTop + i * itemStackDistance;
    const isPinned = i => naturalTop(i) <= stickyTop(i) + 0.5;

    cards.forEach((card, i) => {
      const finalScale = baseScale + i * itemScale;

      // How far the NEXT card has travelled toward its own sticky position.
      let p = 0;
      if (i < cards.length - 1) {
        const sTop = stickyTop(i + 1);
        const travel = Math.max(vh - sTop, 1);
        p = clamp01(1 - (naturalTop(i + 1) - sTop) / travel);
      }
      const scale = 1 - p * (1 - finalScale);

      // Depth dimming instead of filter:blur() — blur repaints a large sticky
      // layer every frame; opacity is composited on the GPU.
      let dim = 0;
      if (blurAmount) {
        let depth = 0;
        for (let j = i + 1; j < cards.length; j++) if (isPinned(j)) depth += 1;
        dim = Math.min(depth * 0.08 * blurAmount, 0.35);
      }

      /* Only touch the DOM when the value actually moved — redundant identical
         writes each frame still cost style recalculation. */
      const inner = inners[i];
      if (!inner) return;
      const prev = lastWriteRef.current[i];
      if (!prev || Math.abs(prev.scale - scale) > 0.0015 || Math.abs(prev.dim - dim) > 0.004) {
        inner.style.transform = `scale(${scale.toFixed(4)})`;
        inner.style.opacity = dim ? (1 - dim).toFixed(3) : '';
        lastWriteRef.current[i] = { scale, dim };
      }
    });

    const pinned = isPinned(cards.length - 1);
    if (pinned && !completedRef.current) {
      completedRef.current = true;
      onStackComplete?.();
    } else if (!pinned) {
      completedRef.current = false;
    }
  }, [stackPosition, itemStackDistance, itemScale, baseScale, blurAmount, onStackComplete]);

  const requestUpdate = useCallback(() => {
    if (!tickingRef.current) {
      tickingRef.current = true;
      requestAnimationFrame(update);
    }
  }, [update]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cards = Array.from(container.querySelectorAll('.scroll-stack-card'));
    cardsRef.current = cards;
    innersRef.current = cards.map(c => c.querySelector('.scroll-stack-card-inner'));
    lastWriteRef.current = [];

    const applyLayout = () => {
      const stackTop = parsePercent(stackPosition, window.innerHeight);
      cards.forEach((card, i) => {
        card.style.top = `${Math.round(stackTop + i * itemStackDistance)}px`;
        card.style.marginBottom = i < cards.length - 1 ? `${itemDistance}px` : '0px';
        card.style.zIndex = String(i + 1);
      });
      lastWriteRef.current = [];
      // Re-measure AFTER the sticky offsets are set, so offsets are current.
      offsetsRef.current = cards.map(getOffsetTop);
    };

    applyLayout();
    requestUpdate();

    const onResize = () => {
      applyLayout();
      requestUpdate();
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', onResize);

    // Fonts/images landing later shift layout — re-measure when they do.
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      cardsRef.current = [];
      innersRef.current = [];
      offsetsRef.current = [];
      lastWriteRef.current = [];
      completedRef.current = false;
    };
  }, [itemDistance, itemStackDistance, stackPosition, requestUpdate, children]);

  return (
    <div className={`scroll-stack ${className}`.trim()} ref={containerRef}>
      {children}
      <div className="scroll-stack-spacer" aria-hidden="true" />
    </div>
  );
};

export default ScrollStack;
