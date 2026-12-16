/* B-18 · estate -> evidence. The same SVG rects travel, then resolve into status.
   Original fleet record index is identity; fleet.order is its stable status sort.
   A shared 1040ms timeline is reversible in flight. No slide content is changed. */
let prsMorphJob = null;
function prsMorphFinish() {
  if (prsMorphJob) prsMorphJob.finish();
}
function prsMorphTake(id) {
  if (!prsMorphJob || !prsMorphJob.ids.includes(id)) return null;
  if (prsMorphJob.canvas !== document.getElementById('prs-canvas')) { prsMorphFinish(); return null; }
  return prsMorphJob.retarget(id);
}
function prsMorphField(slide) {
  const f = PRS.M && PRS.M.fleet, id = slide.dataset.ex;
  if (!f || PRS.M.port || !['cover', 'fleet'].includes(id) || !Array.isArray(f.seq) || !Array.isArray(f.order)) return null;
  const svg = slide.querySelector(id === 'cover' ? '.prs-cv-field .prs-field' : '.prs-fld .prs-field');
  if (!svg || f.seq.length !== f.n || f.order.length !== f.n || !f.n) return null;
  const rects = [...svg.querySelectorAll('rect')].sort((a, b) => a.y.baseVal.value - b.y.baseVal.value || a.x.baseVal.value - b.x.baseVal.value);
  if (rects.length !== f.n) return null;
  const queues = new Map();
  f.seq.forEach((k, i) => { if (!queues.has(k)) queues.set(k, []); queues.get(k).push(i); });
  const offsets = new Map(), keys = id === 'cover' ? f.seq.map((k, i) => i) : f.order.map(k => {
    const q = queues.get(k), at = offsets.get(k) || 0;
    offsets.set(k, at + 1); return q && q[at];
  });
  if (keys.some(k => !Number.isInteger(k)) || new Set(keys).size !== f.n) return null;
  return { svg, rects, keys };
}
function prsMorphGeometry(field, canvas) {
  const box = canvas.getBoundingClientRect(), scale = box.width / 1920, matrix = field.svg.getScreenCTM();
  if (!matrix || !(scale > 0)) return null;
  const wrap = field.svg.parentElement, masked = getComputedStyle(wrap).maskImage !== 'none', wb = wrap.getBoundingClientRect();
  return field.rects.map(r => {
    const x = r.x.baseVal.value, y = r.y.baseVal.value, w = r.width.baseVal.value, h = r.height.baseVal.value;
    const p = new DOMPoint(x, y).matrixTransform(matrix), q = new DOMPoint(x + w, y + h).matrixTransform(matrix);
    const g = { x: (p.x - box.left) / scale, y: (p.y - box.top) / scale, w: (q.x - p.x) / scale, h: (q.y - p.y) / scale,
      fill: r.getAttribute('fill'), alpha: masked ? Math.max(0, Math.min(1, (p.x + (q.x - p.x) / 2 - wb.left) / (wb.width * .36))) : 1 };
    return Object.values(g).every(v => typeof v !== 'number' || Number.isFinite(v)) && g.w > 0 && g.h > 0 && g.fill ? g : null;
  });
}
function prsMorphBounds(marks) {
  const x = Math.min(...marks.map(g => g.x)), y = Math.min(...marks.map(g => g.y));
  return { x, y, w: Math.max(...marks.map(g => g.x + g.w)) - x, h: Math.max(...marks.map(g => g.y + g.h)) - y };
}
function prsMorphShow(canvas, old, node) {
  if (prsReduced()) {
    old.forEach(s => s.remove()); canvas.append(node); node.classList.add('prs-enter', 'prs-still'); prsCounts(node); return true;
  }
  const source = old.find(s => !s.classList.contains('prs-leave'));
  if (!source || !((source.dataset.ex === 'cover' && node.dataset.ex === 'fleet') || (source.dataset.ex === 'fleet' && node.dataset.ex === 'cover'))) return false;
  const a = prsMorphField(source), b = prsMorphField(node);
  if (!a || !b || a.keys.length !== b.keys.length) return false;
  source.classList.remove('prs-hling', 'prs-still'); source.classList.add('prsm-rest'); node.classList.add('prsm-rest'); canvas.append(node);
  const ag = prsMorphGeometry(a, canvas), bg = prsMorphGeometry(b, canvas);
  if (!ag || !bg || ag.some(g => !g) || bg.some(g => !g)) {
    source.classList.remove('prsm-rest'); node.classList.remove('prsm-rest'); node.remove(); return false;
  }
  const forward = source.dataset.ex === 'cover', cover = forward ? ag : bg, fleet = forward ? bg : ag;
  const cb = prsMorphBounds(cover), fb = prsMorphBounds(fleet), dockScale = Math.min(fb.w / cb.w, fb.h / cb.h);
  const targets = new Map(b.keys.map((k, i) => [k, i]));
  const layer = prsSvg('svg', { class: 'prsm-layer', viewBox: '0 0 1920 1080', width: 1920, height: 1080, 'aria-hidden': 'true' });
  const records = [], animations = [], duration = 1040, ease = 'cubic-bezier(.65,0,.35,1)';
  const frame = (g, offset) => ({ transform: `translate(${g.x}px, ${g.y}px) scale(${g.w}, ${g.h})`, fill: g.fill, opacity: g.alpha, offset, easing: ease });
  const reverseFrames = frames => [...frames].reverse().map(f => ({ ...f, offset: 1 - f.offset }));
  old.filter(s => s !== source).forEach(s => s.remove());
  source.classList.add('prs-leave'); source.setAttribute('aria-hidden', 'true'); node.classList.add('prs-enter');
  a.rects.forEach((r, i) => {
    const j = targets.get(a.keys[i]), target = b.rects[j], cg = forward ? ag[i] : bg[j], fg = forward ? bg[j] : ag[i];
    // First a rigid, uniformly scaled field; only then a bounded, top-to-bottom weave.
    const dock = { ...cg, x: fb.x + (cg.x - cb.x) * dockScale, y: fb.y + (fb.h - cb.h * dockScale) / 2 + (cg.y - cb.y) * dockScale,
      w: cg.w * dockScale, h: cg.h * dockScale, alpha: 1 };
    const row = cb.h > cg.h ? (cg.y - cb.y) / (cb.h - cg.h) : 0, start = .44 + row * .08;
    const track = [frame(cg, 0), frame(dock, .40), frame(dock, start), frame(fg, start + .36), frame(fg, 1)];
    const attrs = el => [...el.attributes].map(v => [v.name, v.value]);
    const anchor = document.createComment('shared fleet mark'); r.before(anchor);
    records.push({ r, target, anchor, fromAttrs: attrs(r), toAttrs: attrs(target) });
    [...r.attributes].forEach(v => r.removeAttribute(v.name));
    r.setAttribute('class', 'prsm-mark'); r.setAttribute('x', '0'); r.setAttribute('y', '0');
    r.setAttribute('width', '1'); r.setAttribute('height', '1'); r.setAttribute('rx', '.24'); r.setAttribute('fill', fg.fill);
    target.style.visibility = 'hidden'; layer.append(r);
    animations.push(r.animate(forward ? track : reverseFrames(track), { duration, fill: 'both' }));
  });
  canvas.append(layer);
  // The copy shares the mark clock, so reversing the marks also reverses the scene.
  const coverCopy = [{ opacity: 1, offset: 0 }, { opacity: 0, offset: .16 }, { opacity: 0, offset: 1 }];
  const fleetCopy = [{ opacity: 0, offset: 0 }, { opacity: 0, offset: .43 }, { opacity: 1, offset: .66 }, { opacity: 1, offset: 1 }];
  const copy = (el, frames) => animations.push(el.animate(frames, { duration, fill: 'both', easing: 'linear' }));
  copy(source, forward ? coverCopy : reverseFrames(fleetCopy)); copy(node, forward ? fleetCopy : reverseFrames(coverCopy));
  let finished = false, goal = node.dataset.ex;
  const restore = (r, attrs) => { [...r.attributes].forEach(v => r.removeAttribute(v.name)); attrs.forEach(([k, v]) => r.setAttribute(k, v)); };
  const master = animations[0];
  const job = { ids: [source.dataset.ex, node.dataset.ex], duration, canvas,
    retarget(id) {
      goal = id;
      const returning = goal === source.dataset.ex, time = Math.max(0, Math.min(duration, master.currentTime || 0));
      if (prsReduced() || (returning ? time === 0 : time === duration)) { job.finish(); return returning ? source : node; }
      [source, node].forEach(el => { el.classList.toggle('prs-leave', el.dataset.ex !== goal); if (el.dataset.ex === goal) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true'); });
      animations.forEach(anim => { anim.pause(); anim.currentTime = time; anim.updatePlaybackRate(returning ? -1 : 1); anim.play(); });
      return returning ? source : node;
    },
    finish() {
      if (finished) return; finished = true; master.onfinish = null;
      animations.forEach(anim => anim.cancel());
      const returning = goal === source.dataset.ex, landed = returning ? source : node;
      records.forEach(({ r, target, anchor, fromAttrs, toAttrs }) => {
        restore(r, returning ? fromAttrs : toAttrs);
        if (returning) anchor.replaceWith(r); else target.replaceWith(r);
      });
      (returning ? node : source).remove(); layer.remove(); landed.classList.remove('prsm-rest', 'prs-leave'); landed.classList.add('prs-enter', 'prsm-landed'); landed.removeAttribute('aria-hidden');
      if (prsMorphJob === job) prsMorphJob = null;
      if (landed.isConnected && PRS.alr && PRS.alr.on && typeof prsAlrPlace === 'function') prsAlrPlace();
    }
  };
  prsMorphJob = job;
  const clock = document.timeline.currentTime;
  if (clock != null) animations.forEach(anim => { anim.startTime = clock; });
  master.onfinish = () => job.finish();
  // Facts keep their final values. No count-up or entrance replay competes with the story.
  return true;
}
