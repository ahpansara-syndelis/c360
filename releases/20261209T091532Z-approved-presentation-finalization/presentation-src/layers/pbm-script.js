/* Present · brand mesh motion (local candidate). Replaces only the master's mesh build (cellsIn) through one asserted hook.
   Reference: brand guide Motion > "Mesh Animations: Clean", downloads/motion-004/reference.mp4 (7.0 s, 1920x1080), plus the
   guide's motion Dos and Don'ts. Observed there: the field is already present; whole cells (shape layers, opaque) arrive one
   after another from one frame corner, each by position along a lattice angle from beyond the frame edge or by scale from a
   point; channels are wide while cells travel and close as each cell settles; no fade, no rotation; strong ease-out.
   Durations/easing below are estimates fitted to that file (the guide states none). Animations are created with the master's
   own anim(), so its jobs list, finish() and cancellation own them; nothing here loops or runs per frame. */
(() => {
  'use strict';
  // The same approved Clean choreography, now about 1.1 s on open and each normal slide change.
  const T0 = 160;                       /* deck open / Replay lead-in */
  const NAV_T0 = 120;                   /* normal next/back navigation lead-in */
  const SPREAD = 420;                   /* same corner-to-far-cell ordering */
  const DUR = 520;                      /* same travel/growth paths and easing */
  const EASE = 'cubic-bezier(.16,1,.3,1)';  /* expo-like ease-out (reference coverage: ~50% of a cell within ~0.1 s) */
  const S60 = Math.sqrt(3) / 2;
  let tok = 0;
  const last = { cells: 0, slide: 0, scale: 0, end: 0 };

  function plan(g, W, H) {
    let b; try { b = g.getBBox(); } catch (e) { b = null; }
    if (!b || !(b.width > 0) || !(b.height > 0)) return null;
    const top = b.y <= 2, right = b.x + b.width >= W - 2;
    if (top) {                          /* enters down-left along the lattice's 60-degree edge, from above the frame */
      const D = (b.y + b.height) / S60 + 6;
      return { kind: 'slide', from: `${Math.round(D * 0.5)}px ${Math.round(-D * S60)}px` };
    }
    if (right) {                        /* enters along the lattice horizontal, from beyond the right edge */
      return { kind: 'slide', from: `${Math.round(W - b.x + 6)}px 0px` };
    }
    /* an interior cell grows from its point nearest the origin corner (top-right) */
    return { kind: 'scale', origin: `${Math.round(b.x + b.width)}px ${Math.round(b.y)}px` };
  }

  function cellsIn(P, t0, anim) {
    const mesh = P && P.mesh, cells = (P && P.cells) || [];
    if (!mesh || !cells.length || typeof anim !== 'function') return;
    const svg = mesh.querySelector('svg'), vb = svg && svg.viewBox && svg.viewBox.baseVal;
    const W = vb && vb.width, H = vb && vb.height;
    if (!(W > 0) || !(H > 0)) return;
    const my = ++tok; mesh.__pbmTok = my; mesh.classList.add('pbm-build');
    last.cells = last.slide = last.scale = last.end = 0;
    const list = [];
    cells.forEach(g => {
      const p = plan(g, W, H); if (!p) return;
      const delay = (t0 || 0) + Math.round((+g.dataset.dk2D || 0) * SPREAD);
      let a;
      if (p.kind === 'slide') a = anim(g, [{ translate: p.from }, { translate: '0px 0px' }], delay, DUR, EASE);
      else a = anim(g, [{ scale: '0.08', opacity: 0, transformOrigin: p.origin }, { scale: '0.1', opacity: 1, transformOrigin: p.origin, offset: 0.004 },
        { scale: '1', opacity: 1, transformOrigin: p.origin }], delay, DUR, EASE);
      if (a) { list.push(a); last[p.kind]++; last.end = Math.max(last.end, delay + DUR); }
    });
    last.cells = list.length;
    const clear = () => { if (mesh.__pbmTok === my) { mesh.classList.remove('pbm-build'); mesh.__pbmTok = 0; } };
    if (!list.length) { clear(); return; }
    Promise.all(list.map(a => a.finished)).then(clear, clear);
  }

  window.__pbm = { cellsIn, T0, NAV_T0, SPREAD, DUR, EASE, stats: () => Object.assign({}, last), speed: .66, everySlide: true, version: 3 };
})();
