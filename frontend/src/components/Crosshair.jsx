import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './Crosshair.css';

const lerp = (a, b, n) => (1 - n) * a + n * b;

/**
 * Crosshair with target lock.
 *
 * Each hairline is drawn as TWO segments (left/right, top/bottom) rather than
 * one bar. Free-tracking, the two halves meet at the cursor and read as a
 * single continuous line. On lock, the halves retract to the edges of the
 * target box — so the box interior is occupied purely by the corner brackets
 * and the lines resume outside them, like a scope reticle.
 */
const Crosshair = ({
  color = 'rgba(185, 140, 58, 0.55)',
  lockColor = '#101c33',
  containerRef = null,
  targetSelector = 'a, button, [data-crosshair-target]',
  padding = 10,
}) => {
  const rootRef = useRef(null);
  const hLeftRef = useRef(null);
  const hRightRef = useRef(null);
  const vTopRef = useRef(null);
  const vBottomRef = useRef(null);
  const bracketRef = useRef(null);

  const mouse = useRef({ x: 0, y: 0 });
  const locked = useRef(false);
  const size = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const container = containerRef?.current;
    const target = container || window;
    const hLeft = hLeftRef.current;
    const hRight = hRightRef.current;
    const vTop = vTopRef.current;
    const vBottom = vBottomRef.current;
    const bracket = bracketRef.current;
    if (!hLeft || !hRight || !vTop || !vBottom || !bracket) return;

    const lines = [hLeft, hRight, vTop, vBottom];
    let rafId = 0;
    const pos = { x: 0, y: 0 };

    const measure = () => {
      if (container) {
        const b = container.getBoundingClientRect();
        size.current = { w: b.width, h: b.height };
      } else {
        size.current = { w: window.innerWidth, h: window.innerHeight };
      }
    };
    measure();

    /* ── free tracking: halves meet at the cursor ── */
    const drawFree = (x, y) => {
      const { w, h } = size.current;
      gsap.set(hLeft, { x: 0, y, width: Math.max(x, 0) });
      gsap.set(hRight, { x, y, width: Math.max(w - x, 0) });
      gsap.set(vTop, { x, y: 0, height: Math.max(y, 0) });
      gsap.set(vBottom, { x, y, height: Math.max(h - y, 0) });
    };

    /* ── locked: halves retract to the edges of the target box ── */
    const drawLocked = (bx, by, bw, bh) => {
      const { w, h } = size.current;
      const cx = bx + bw / 2;
      const cy = by + bh / 2;
      const d = 0.34;
      const ease = 'power3.out';

      gsap.to(hLeft, { x: 0, y: cy, width: Math.max(bx, 0), duration: d, ease, overwrite: true });
      gsap.to(hRight, { x: bx + bw, y: cy, width: Math.max(w - (bx + bw), 0), duration: d, ease, overwrite: true });
      gsap.to(vTop, { x: cx, y: 0, height: Math.max(by, 0), duration: d, ease, overwrite: true });
      gsap.to(vBottom, { x: cx, y: by + bh, height: Math.max(h - (by + bh), 0), duration: d, ease, overwrite: true });
      gsap.to(lines, { backgroundColor: lockColor, duration: 0.25, overwrite: 'auto' });
    };

    const render = () => {
      if (!locked.current) {
        pos.x = lerp(pos.x, mouse.current.x, 0.16);
        pos.y = lerp(pos.y, mouse.current.y, 0.16);
        drawFree(pos.x, pos.y);
      }
      rafId = requestAnimationFrame(render);
    };

    /* ── pointer ── */
    const handleMouseMove = ev => {
      if (container) {
        const b = container.getBoundingClientRect();
        mouse.current = { x: ev.clientX - b.left, y: ev.clientY - b.top };
        const inside =
          ev.clientX >= b.left && ev.clientX <= b.right &&
          ev.clientY >= b.top && ev.clientY <= b.bottom;
        // Never fight the lock animation — only manage visibility while free.
        if (!locked.current) {
          gsap.to(lines, { opacity: inside ? 1 : 0, duration: 0.3, overwrite: 'auto' });
        }
      } else {
        mouse.current = { x: ev.clientX, y: ev.clientY };
        if (!locked.current) {
          gsap.to(lines, { opacity: 1, duration: 0.3, overwrite: 'auto' });
        }
      }
    };

    gsap.set(lines, { opacity: 0 });
    gsap.set(bracket, { opacity: 0, scale: 1.25 });
    rafId = requestAnimationFrame(render);
    target.addEventListener('mousemove', handleMouseMove);

    const onResize = () => {
      measure();
      if (!locked.current) drawFree(pos.x, pos.y);
    };
    window.addEventListener('resize', onResize);

    /* ── lock / unlock ── */
    const lockOn = el => {
      const r = el.getBoundingClientRect();
      const base = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
      const bx = r.left - base.left - padding;
      const by = r.top - base.top - padding;
      const bw = r.width + padding * 2;
      const bh = r.height + padding * 2;

      locked.current = true;
      pos.x = bx + bw / 2;
      pos.y = by + bh / 2;

      gsap.to(lines, { opacity: 1, duration: 0.2, overwrite: 'auto' });
      gsap.to(bracket, {
        x: bx, y: by, width: bw, height: bh,
        opacity: 1, scale: 1,
        duration: 0.34, ease: 'power3.out', overwrite: true,
      });
      drawLocked(bx, by, bw, bh);
    };

    const unlock = () => {
      locked.current = false;
      gsap.to(bracket, { opacity: 0, scale: 1.25, duration: 0.22, ease: 'power2.in', overwrite: true });
      gsap.to(lines, { backgroundColor: color, duration: 0.25, overwrite: 'auto' });
    };

    /* Press feedback: brackets clamp in briefly on click. */
    const punch = () => {
      if (!locked.current) return;
      gsap.fromTo(bracket, { scale: 1 }, { scale: 0.93, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    };

    const scope = container || document;
    const els = Array.from(scope.querySelectorAll(targetSelector));
    const enter = e => lockOn(e.currentTarget);

    els.forEach(el => {
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', unlock);
      el.addEventListener('mousedown', punch);
    });

    return () => {
      cancelAnimationFrame(rafId);
      target.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', onResize);
      els.forEach(el => {
        el.removeEventListener('mouseenter', enter);
        el.removeEventListener('mouseleave', unlock);
        el.removeEventListener('mousedown', punch);
      });
    };
  }, [containerRef, color, lockColor, targetSelector, padding]);

  return (
    <div ref={rootRef} className="crosshair-root" style={{ position: containerRef ? 'absolute' : 'fixed' }}>
      {/* horizontal halves */}
      <div ref={hLeftRef} className="crosshair-line crosshair-line-h" style={{ backgroundColor: color }} />
      <div ref={hRightRef} className="crosshair-line crosshair-line-h" style={{ backgroundColor: color }} />
      {/* vertical halves */}
      <div ref={vTopRef} className="crosshair-line crosshair-line-v" style={{ backgroundColor: color }} />
      <div ref={vBottomRef} className="crosshair-line crosshair-line-v" style={{ backgroundColor: color }} />

      <div ref={bracketRef} className="crosshair-bracket" style={{ color: lockColor }}>
        <span className="ch-corner ch-tl" />
        <span className="ch-corner ch-tr" />
        <span className="ch-corner ch-bl" />
        <span className="ch-corner ch-br" />
      </div>
    </div>
  );
};

export default Crosshair;
