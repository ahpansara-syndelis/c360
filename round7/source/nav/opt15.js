/* Navigation and header: 15 options for George, drawn on the real Round 7 page for pictures only (21 Dec).
   window.__nx({L, S, H}) draws the named option of each group; a group left out stays as the page has it today.
   html.nx-open shows the pointing state. The account, section, pages and window are read from the page; the page figures
   were read from each page of Kentworth by figures.py. */
(function () {
  var root = document.documentElement;
  var ICON = {
    ov: '<rect x="2.5" y="2.5" width="4.5" height="4.5"/><rect x="9" y="2.5" width="4.5" height="4.5"/><rect x="2.5" y="9" width="4.5" height="4.5"/><rect x="9" y="9" width="4.5" height="4.5"/>',
    fin: '<path d="M3.5 13V8.5M8 13V3.5M12.5 13v-3"/><path d="M2 13.5h12"/>',
    deals: '<path d="M2.5 3h11l-4.2 5.2V13L6.7 11.6V8.2Z"/>',
    ib: '<path d="M8 2.2l5.8 2.9L8 8 2.2 5.1Z"/><path d="M2.2 8l5.8 2.9L13.8 8"/><path d="M2.2 10.9l5.8 2.9 5.8-2.9"/>',
    svc: '<circle cx="8" cy="8" r="5.8"/><circle cx="8" cy="8" r="2.4"/><path d="M3.9 3.9l2.4 2.4M9.7 9.7l2.4 2.4M12.1 3.9L9.7 6.3M6.3 9.7l-2.4 2.4"/>',
    find: '<circle cx="7" cy="7" r="4.6"/><path d="M10.4 10.4L14 14"/>',
    cal: '<rect x="2.2" y="3.2" width="11.6" height="10.6" rx="1"/><path d="M2.2 6.6h11.6M5.2 1.8v2.6M10.8 1.8v2.6"/>',
    chev: '<path d="M4 6.2l4 4 4-4"/>' };
  function ic(k, s, w) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="' + (w || 1.25) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>'; }
  var SEC = [['ov', 'Overview'], ['fin', 'Financials'], ['deals', 'Deals'], ['ib', 'Install base'], ['svc', 'Service']];
  var NAME = {}; SEC.forEach(function (s) { NAME[s[0]] = s[1]; });
  var LINE = { ov: 'Health, value and what to watch', fin: 'Bookings, renewals and lifetime value', deals: 'Pipeline, pricing and win/loss', ib: 'Fleet, lifecycle, capacity and reliability', svc: 'Cases, escalations and response' };
  /* page, what it shows (my wording), headline figure and its label (read from the page, Kentworth, 21 Dec) */
  var PAGES = { ov: [],
    fin: [['CLV', 'Lifetime value and what it is made of', '$551M', 'lifetime value'], ['Bookings', 'What was booked, when and through whom', '$113M', 'booked, 36 months'], ['Renewals', 'What was due, kept and has lapsed', '83%', 'renewal rate']],
    deals: [['Pipeline', 'Open deals by stage and by age', '$16.6M', 'open pipeline'], ['Pricing', 'Discount off list and price per TiB', '41.9%', 'discount off list'], ['Win/loss', 'Win rate, and the value won and lost', '50%', 'win rate']],
    ib: [['Fleet', 'Every array, by product and site', '1,780', 'arrays'], ['Lifecycle', 'When support and hardware end', '122', 'support lapsed'], ['Capacity', 'How full the arrays are', '43%', 'utilisation'], ['Reliability', 'Issues and disruptions this month', '3', 'had an issue']],
    svc: [['Cases', 'Open cases by severity and response', '1', 'severity 1 case']] };
  var OVFIG = ['55', 'health score'], VIT = [['55', 'health score'], ['$551M', 'lifetime value'], ['1,780', 'arrays'], ['$16.6M', 'open pipeline']];
  function q(s) { return document.querySelector(s); }
  function txt(e) { return e ? (e.textContent || '').trim() : ''; }
  function el(tag, id, cls, html) { var e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function rect(e) { return e.getBoundingClientRect(); }
  function here() {
    var sel = q('#panel > .viewtabs > .viewtab[aria-selected="true"]'), cs = q('#rechead .crumbsel');
    return { sec: root.getAttribute('data-r7sec') || 'ov', page: txt(sel), acct: txt(q('#acctname')), sub: cs && cs.selectedOptions && cs.selectedOptions[0] ? txt(cs.selectedOptions[0]).replace(/\s*[.…]+$/, '') : '',
      meta: [].slice.call(document.querySelectorAll('#rechead .r7b-meta')).map(function (m) { return m.innerHTML; })[0] || '',
      win: [].slice.call(document.querySelectorAll('#panel > .viewtabs .pl4-seg button')).map(function (b) { return [txt(b), b.getAttribute('aria-pressed') === 'true']; }) };
  }
  var logo = '<span class="nx-logo"></span>';                     /* the page's own logo shows through */
  function chev() { return '<span class="nx-chev">' + ic('chev', 14, 1.5) + '</span>'; }
  function search(w, label, key) { return '<div class="nx-search" style="width:' + w + 'px">' + ic('find', 16, 1.4) + '<span>' + label + '</span><kbd class="nx-key">' + key + '</kbd></div>'; }
  var user = '<div class="nx-user"><span class="nx-av">G</span>George' + chev() + '</div>';
  function asof(long) { return '<div class="nx-asof">' + ic('cal', 16, 1.3) + (long ? 'As of ' : '') + '<b>18 Aug 2026</b> · FY27 Q3</div>'; }
  function seg(win, cls) { return win.length ? '<div class="nx-seg' + (cls ? ' ' + cls : '') + '">' + win.map(function (w) { return '<span' + (w[1] ? ' class="on"' : '') + '>' + w[0] + '</span>'; }).join('') + '</div>' : ''; }
  function tabs(h) { return PAGES[h.sec].map(function (p) { return '<span class="nx-tb' + (p[0] === h.page ? ' on' : '') + '">' + p[0] + '</span>'; }).join(''); }
  function cursor(x, y) { var c = el('div', 'nx-cur', '', '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 2.5v15.2l4.1-3.6 2.7 6 2.5-1.1-2.7-5.9 5.5-.4z" fill="#0E2238" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>'); c.style.left = Math.round(x) + 'px'; c.style.top = Math.round(y) + 'px'; document.body.appendChild(c); }
  function clear() {
    ['nx-head', 'nx-idx', 'nx-spn', 'nx-drw', 'nx-dk', 'nx-rl', 'nx-rlx', 'nx-sd', 'nx-sdh', 'nx-dd', 'nx-cur', 'nx-bn', 'nx-vit'].forEach(function (i) { var e = document.getElementById(i); if (e) e.remove(); });
    root.className = root.className.split(/\s+/).filter(function (c) { return c.indexOf('nx') !== 0; }).join(' ');
  }
  function drawer(top, k, hovRow) {
    var d = el('div', 'nx-drw'); d.innerHTML = '<div class="nx-dh">' + ic(k, 22) + NAME[k] + '</div><div class="nx-dl">' + LINE[k] + '</div>' + PAGES[k].map(function (p, i) { return '<div class="nx-r' + (i === hovRow ? ' hov' : '') + '"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>'; }).join('') + '<span class="nx-em">' + ic(k, 150, 0.5) + '</span>';
    document.body.appendChild(d); d.style.top = top + 'px';
  }
  function tree(h, id, hov) {
    var t = el('nav', id, 'nx-tree'); t.innerHTML = SEC.map(function (s) {
      return '<div class="nx-g' + (s[0] === h.sec ? ' on' : '') + '"><div class="nx-s">' + ic(s[0], 20) + s[1] + '</div>' + PAGES[s[0]].map(function (p) { return '<div class="nx-p' + (s[0] === h.sec && p[0] === h.page ? ' on' : '') + (p[0] === hov ? ' hov' : '') + '">' + p[0] + '</div>'; }).join('') + '</div>';
    }).join(''); document.body.appendChild(t); return t;
  }

  window.__nx = function (o) {
    clear(); o = o || {}; root.classList.add('nx');
    var h = here(), sb = q('#r7b-sb'), top, e, b;
    if (o.H) { root.classList.add('nxH-' + o.H); if (o.H !== 'vitals') root.classList.add('nxH'); }
    if (o.S) root.classList.add('nxS', 'nxS-' + o.S);
    if (o.L) { root.classList.add('nxL-' + o.L); if (o.L !== 'map') root.classList.add('nxL'); }
    void document.body.offsetHeight; top = sb ? Math.round(rect(sb).top) : 183;

    /* ── H · the header and the account line ── */
    if (o.H && o.H !== 'vitals') { e = el('div', 'nx-head'); document.body.appendChild(e); }
    if (o.H === 'command') e.innerHTML = '<div class="nx-in">' + logo + '<span class="nx-vr"></span><div class="nx-path">Portfolio<i>/</i><span class="nx-sw"><span class="nx-mono">KB</span><b>' + h.acct + '</b>' + chev() + '</span><i>/</i><span class="nx-sw pl">' + h.sub + chev() + '</span></div><span class="nx-sp"></span>' +
      search(262, 'Search or jump to…', 'Ctrl K') + '<span style="width:14px"></span><div class="nx-chip">' + ic('cal', 15, 1.3) + '<b>18 Aug 2026</b> · FY27 Q3</div><span class="nx-vr"></span>' + user + '</div>';
    if (o.H === 'account') e.innerHTML = '<div class="nx-in">' + logo + '<span class="nx-vr"></span><div class="nx-acct"><div class="nx-an">' + h.acct + chev() + '</div><div class="nx-am">' + h.meta.replace(/^[^<]*<i>·<\/i>/, '') + '</div></div><span style="width:22px"></span><span class="nx-sw pl">' + h.sub + chev() + '</span><span class="nx-sp"></span>' +
      search(250, 'Search', '/') + '<span style="width:18px"></span>' + asof(false) + '<span class="nx-vr"></span>' + user + '</div>';
    if (o.H === 'context') e.innerHTML = '<div class="nx-in">' + logo + '<span class="nx-sp"></span>' + search(480, 'Search accounts, systems, people', '/') + '<span class="nx-sp"></span>' + user + '</div>' +
      '<div class="nx-in r2"><div class="nx-path">Portfolio<i>/</i><span class="nx-sw"><b>' + h.acct + '</b>' + chev() + '</span><i>/</i><span class="nx-sw pl">' + h.sub + chev() + '</span></div><span class="nx-sp"></span>' + asof(true) + '</div>';
    if (o.H === 'vitals' || o.vitals) { var tr = q('#rechead .titlerow'); if (tr) tr.appendChild(el('span', 'nx-vit', '', VIT.map(function (v) { return '<span><b>' + v[0] + '</b>' + v[1] + '</span>'; }).join(''))); }
    void document.body.offsetHeight; top = sb ? Math.round(rect(sb).top) : 183;

    /* ── S · the second level, on the banner ── */
    if (o.S && sb) {
      var bn = el('div', 'nx-bn', 'nxS-' + o.S); sb.appendChild(bn);
      if (o.S === 'headline') bn.innerHTML = '<div class="nx-eb">' + ic(h.sec, 15, 1.4) + NAME[h.sec] + '</div><div class="nx-ch">' + PAGES[h.sec].map(function (p) { return '<span' + (p[0] === h.page ? ' class="on"' : '') + '>' + p[0] + '</span>'; }).join('') + '</div><div class="nx-win">' + seg(h.win) + '</div>';
      if (o.S === 'underline') bn.innerHTML = '<div class="nx-tabs">' + tabs(h) + '<span class="nx-dv"></span>' + seg(h.win, 'lt') + '</div>';
      if (o.S === 'line') bn.innerHTML = '<div class="nx-bar"><div class="nx-st">' + ic(h.sec, 18, 1.4) + NAME[h.sec] + '</div><span class="nx-dv"></span><div class="nx-tabs">' + tabs(h) + '</div>' + seg(h.win, 'lt') + '</div>';
      if (o.S === 'figures') bn.innerHTML = '<div class="nx-ft">' + PAGES[h.sec].map(function (p) { return '<div class="nx-ftab' + (p[0] === h.page ? ' on' : '') + '"><b>' + p[0] + '</b><span><i>' + p[2] + '</i>' + p[3] + '</span></div>'; }).join('') + seg(h.win, 'lt') + '</div>';
      if (o.S === 'segment') bn.innerHTML = '<div class="nx-sg"><div class="nx-seg big">' + PAGES[h.sec].map(function (p) { return '<span' + (p[0] === h.page ? ' class="on"' : '') + '>' + p[0] + '</span>'; }).join('') + '</div>' + seg(h.win, 'lt') + '</div>';
      if (o.S === 'title') {
        bn.innerHTML = '<div class="nx-tl"><span class="a">' + NAME[h.sec] + '</span><i>/</i><span>' + h.page + '</span><span class="nx-cb">' + ic('chev', 16, 1.6) + '</span></div><div class="nx-win">' + seg(h.win, 'lt') + '</div>';
        var dd = el('div', 'nx-dd', '', PAGES[h.sec].map(function (p, i) { return '<div class="nx-r' + (p[0] === h.page ? ' on' : '') + (i === 2 ? ' hov' : '') + '"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>'; }).join('')); document.body.appendChild(dd);
        b = rect(bn.querySelector('.nx-tl span:nth-of-type(2)')); dd.style.left = Math.round(b.left - 16) + 'px'; dd.style.top = Math.round(b.bottom + 12) + 'px';
        cursor(b.left + 230, b.bottom + 12 + 150);
      }
    }
    void document.body.offsetHeight; top = sb ? Math.round(rect(sb).top) : 183;

    /* ── L · the left navigation ── */
    if (o.L === 'index') {
      e = el('nav', 'nx-idx'); e.innerHTML = SEC.map(function (s) { return '<div class="nx-t' + (s[0] === h.sec ? ' on' : '') + (s[0] === 'deals' ? ' hov' : '') + '">' + ic(s[0], 20) + '<span>' + s[1] + '</span></div>'; }).join(''); document.body.appendChild(e); e.style.top = top + 'px';
      drawer(top, 'deals', 1); cursor(178, top + 158);
    }
    if (o.L === 'spine') {
      e = el('nav', 'nx-spn'); e.innerHTML = SEC.map(function (s) { return '<div class="nx-t' + (s[0] === h.sec ? ' on' : '') + (s[0] === 'deals' ? ' hov' : '') + '"><span>' + s[1] + '</span></div>'; }).join(''); document.body.appendChild(e); e.style.top = top + 'px';
      drawer(top, 'deals', 1); cursor(178, top + 158);
    }
    if (o.L === 'map') {
      e = el('nav', 'nx-dk'); e.innerHTML = SEC.map(function (s) {
        var kids = PAGES[s[0]];
        return '<div class="nx-g' + (s[0] === h.sec ? ' on' : '') + (kids.length ? ' kids' : '') + '"><div class="nx-s"><span class="nx-i">' + ic(s[0], 20) + '</span><span class="nx-n">' + s[1] + '</span>' + (kids.length ? '' : '<span class="nx-fig"><b>' + OVFIG[0] + '</b>' + OVFIG[1] + '</span>') + '</div>' +
          kids.map(function (p) { return '<div class="nx-p' + (s[0] === h.sec && p[0] === h.page ? ' on' : '') + (p[0] === 'Pipeline' ? ' hov' : '') + '">' + p[0] + '<span class="nx-fig"><b>' + p[2] + '</b>' + p[3] + '</span></div>'; }).join('') + '</div>';
      }).join(''); document.body.appendChild(e); e.style.top = Math.min(top, 172) + 'px';
      cursor(196, Math.min(top, 172) + 236);
    }
    if (o.L === 'rail') {
      e = el('nav', 'nx-rl'); e.innerHTML = SEC.map(function (s) { return '<div class="nx-t' + (s[0] === h.sec ? ' on' : '') + '">' + ic(s[0], 20) + '<span>' + s[1] + '</span></div>'; }).join(''); document.body.appendChild(e);
      tree(h, 'nx-rlx', 'Pricing'); cursor(170, 64 + 22 + 42 + 8 + 42 + 96 + 8 + 42 + 32 + 10);
    }
    if (o.L === 'side') { tree(h, 'nx-sd', ''); document.body.appendChild(el('div', 'nx-sdh')); }
    return { here: h, bannerTop: top };
  };
})();
