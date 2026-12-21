/* Navigation and header: three directions drawn on the real Round 7 page, for pictures only (21 Dec).
   window.__nx(option) draws one of 'A', 'B', 'C'; html.nx-open shows the pointing state. Reads the account, the section, the pages
   and the window from the page itself; the page figures in option B were read from each page of Kentworth by hf/n2.py. */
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
  var LINE = { ov: 'Health, value and what to watch', fin: 'Bookings, renewals and lifetime value', deals: 'Pipeline, pricing and win/loss', ib: 'Fleet, lifecycle, capacity and reliability', svc: 'Cases, escalations and response' };
  /* page, what it shows (my wording), headline figure and its label (read from the page, Kentworth, 21 Dec) */
  var PAGES = { ov: [],
    fin: [['CLV', 'Lifetime value and what it is made of', '$551M', 'lifetime value'], ['Bookings', 'What was booked, when and through whom', '$113M', 'booked, 36 months'], ['Renewals', 'What was due, kept and has lapsed', '83%', 'renewal rate']],
    deals: [['Pipeline', 'Open deals by stage and by age', '$16.6M', 'open pipeline'], ['Pricing', 'Discount off list and price per TiB', '41.9%', 'discount off list'], ['Win/loss', 'Win rate, and the value won and lost', '50%', 'win rate']],
    ib: [['Fleet', 'Every array, by product and site', '1,780', 'arrays'], ['Lifecycle', 'When support and hardware end', '122', 'support lapsed'], ['Capacity', 'How full the arrays are', '43%', 'utilisation'], ['Reliability', 'Issues and disruptions this month', '3', 'had an issue']],
    svc: [['Cases', 'Open cases by severity and response', '1', 'severity 1 case']] };
  var OVFIG = ['55', 'health score'];
  function q(s) { return document.querySelector(s); }
  function txt(e) { return e ? (e.textContent || '').trim() : ''; }
  function el(tag, id, cls, html) { var e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function here() {
    var sel = q('#panel > .viewtabs > .viewtab[aria-selected="true"]'), cs = q('#rechead .crumbsel');
    return { sec: root.getAttribute('data-r7sec') || 'ov', page: txt(sel), acct: txt(q('#acctname')), sub: cs && cs.selectedOptions && cs.selectedOptions[0] ? txt(cs.selectedOptions[0]).replace(/\s*[.…]+$/, '') : '',
      meta: [].slice.call(document.querySelectorAll('#rechead .r7b-meta')).map(function (m) { return m.innerHTML; })[0] || '',
      win: [].slice.call(document.querySelectorAll('#panel > .viewtabs .pl4-seg button')).map(function (b) { return [txt(b), b.getAttribute('aria-pressed') === 'true']; }) };
  }
  function logo() { return '<span class="nx-logo"></span>'; }   /* the page's own logo shows through */
  function search(w, label, key) { return '<div class="nx-search" style="width:' + w + 'px">' + ic('find', 16, 1.4) + '<span>' + label + '</span><kbd class="nx-key">' + key + '</kbd></div>'; }
  function user() { return '<div class="nx-user"><span class="nx-av">G</span>George<span class="nx-chev">' + ic('chev', 14, 1.5) + '</span></div>'; }
  function seg(win, lt) { return win.length ? '<div class="nx-seg' + (lt ? ' lt' : '') + '">' + win.map(function (w) { return '<span' + (w[1] ? ' class="on"' : '') + '>' + w[0] + '</span>'; }).join('') + '</div>' : ''; }
  function tabs(h, hov) { return PAGES[h.sec].map(function (p) { return '<span class="nx-tb' + (p[0] === h.page ? ' on' : '') + (p[0] === hov ? ' hov' : '') + '">' + p[0] + '</span>'; }).join(''); }
  function cursor(x, y) { var c = el('div', 'nx-cur', '', '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 2.5v15.2l4.1-3.6 2.7 6 2.5-1.1-2.7-5.9 5.5-.4z" fill="#0E2238" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>'); c.style.left = x + 'px'; c.style.top = y + 'px'; document.body.appendChild(c); }
  function clear() { ['nx-head', 'nx-idx', 'nx-drw', 'nx-dk', 'nx-rail', 'nx-pop', 'nx-cur', 'nx-bn', 'nx-vit'].forEach(function (i) { var e = document.getElementById(i); if (e) e.remove(); }); root.classList.remove('nx', 'nxA', 'nxB', 'nxC', 'nx-open'); }
  function rect(e) { return e.getBoundingClientRect(); }

  window.__nx = function (opt) {
    clear(); root.classList.add('nx', 'nx' + opt);
    var h = here(), head = el('div', 'nx-head'), sb = q('#r7b-sb'), bn = el('div', 'nx-bn', 'nx' + opt), b, r;
    document.body.appendChild(head); if (sb) sb.appendChild(bn);

    if (opt === 'A') {
      /* header: quiet. The logo, a real search field in the middle, the date and the user */
      head.innerHTML = '<div class="nx-in">' + logo() + '<span class="nx-sp"></span>' + search(480, 'Search accounts, systems, people', 'Ctrl K') + '<span class="nx-sp"></span><div class="nx-asof">' + ic('cal', 16, 1.3) + 'As of <b>18 Aug 2026</b> · FY27 Q3</div><span class="nx-vr"></span>' + user() + '</div>';
      /* the sections: index tabs on the page's left edge; the open section's tab is part of the page */
      var idx = el('nav', 'nx-idx'); idx.innerHTML = SEC.map(function (s) { return '<div class="nx-t' + (s[0] === h.sec ? ' on' : '') + (s[0] === 'deals' ? ' hov' : '') + '">' + ic(s[0], 20) + '<span>' + s[1] + '</span></div>'; }).join(''); document.body.appendChild(idx); idx.style.top = Math.round(rect(sb).top) + 'px';
      var drw = el('div', 'nx-drw'); drw.innerHTML = '<div class="nx-dh">' + ic('deals', 22) + 'Deals</div><div class="nx-dl">' + LINE.deals + '</div>' + PAGES.deals.map(function (p, i) { return '<div class="nx-r' + (i === 1 ? ' hov' : '') + '"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>'; }).join(''); drw.insertAdjacentHTML('beforeend', '<span class="nx-em">' + ic('deals', 150, 0.5) + '</span>'); document.body.appendChild(drw); drw.style.top = Math.round(rect(sb).top) + 'px';
      /* the banner: the section is a small line, its pages are the headline */
      bn.innerHTML = '<div class="nx-eb">' + ic(h.sec, 15, 1.4) + SEC.filter(function (s) { return s[0] === h.sec; })[0][1] + '</div><div class="nx-ch">' + PAGES[h.sec].map(function (p) { return '<span' + (p[0] === h.page ? ' class="on"' : '') + '>' + p[0] + '</span>'; }).join('') + '</div><div class="nx-win">' + seg(h.win) + '</div>';
      cursor(178, Math.round(rect(sb).top) + 158);
    }

    if (opt === 'B') {
      /* header: a command bar. Where you are sits beside the logo and each part is a switch; search doubles as "jump to" */
      head.innerHTML = '<div class="nx-in">' + logo() + '<span class="nx-vr"></span><div class="nx-path">Portfolio<i>/</i><span class="nx-sw"><span class="nx-mono">KB</span><b>' + h.acct + '</b><span class="nx-chev">' + ic('chev', 14, 1.5) + '</span></span><i>/</i><span class="nx-sw pl">' + h.sub + '<span class="nx-chev">' + ic('chev', 14, 1.5) + '</span></span></div><span class="nx-sp"></span>' +
        search(262, 'Search or jump to…', 'Ctrl K') + '<span style="width:14px"></span><div class="nx-chip">' + ic('cal', 15, 1.3) + '<b>18 Aug 2026</b> · FY27 Q3</div><span class="nx-vr"></span>' + user() + '</div>';
      /* the dock: square, and it opens in place into a map of the account; every page shows its headline figure */
      var dk = el('nav', 'nx-dk'); dk.innerHTML = SEC.map(function (s) {
        var kids = PAGES[s[0]];
        return '<div class="nx-g' + (s[0] === h.sec ? ' on' : '') + (kids.length ? ' kids' : '') + '"><div class="nx-s"><span class="nx-i">' + ic(s[0], 20) + '</span><span class="nx-n">' + s[1] + '</span>' + (kids.length ? '' : '<span class="nx-fig"><b>' + OVFIG[0] + '</b>' + OVFIG[1] + '</span>') + '</div>' +
          kids.map(function (p) { return '<div class="nx-p' + (s[0] === h.sec && p[0] === h.page ? ' on' : '') + (p[0] === 'Pipeline' ? ' hov' : '') + '">' + p[0] + '<span class="nx-fig"><b>' + p[2] + '</b>' + p[3] + '</span></div>'; }).join('') + '</div>';
      }).join(''); document.body.appendChild(dk); dk.style.top = Math.round(rect(sb).top) + 'px';
      /* the banner keeps its title; the pages are underlined tabs on its lower edge, the window a light switch beside them */
      bn.innerHTML = '<div class="nx-tabs">' + tabs(h, 'Renewals') + '<span class="nx-dv"></span>' + seg(h.win, true) + '</div>';
      cursor(196, Math.round(rect(sb).top) + 236);
      var tr = q('#rechead .titlerow'); if (tr) { var vit = el('span', 'nx-vit', '', [['55', 'health score'], ['$551M', 'lifetime value'], ['1,780', 'arrays'], ['$16.6M', 'open pipeline']].map(function (v) { return '<span><b>' + v[0] + '</b>' + v[1] + '</span>'; }).join('')); tr.appendChild(vit); }
    }

    if (opt === 'C') {
      /* header: it carries the account, so the page can start with the section */
      head.innerHTML = '<div class="nx-in">' + logo() + '<span class="nx-vr"></span><div class="nx-acct"><div class="nx-an">' + h.acct + '<span class="nx-chev">' + ic('chev', 14, 1.5) + '</span></div><div class="nx-am">' + h.meta.replace(/^[^<]*<i>·<\/i>/, '') + '</div></div><span style="width:22px"></span><span class="nx-sw pl" style="font:400 13.5px/1 var(--font-sans)">' + h.sub + '<span class="nx-chev">' + ic('chev', 14, 1.5) + '</span></span><span class="nx-sp"></span>' +
        search(250, 'Search', 'Ctrl K') + '<span style="width:18px"></span><div class="nx-asof">' + ic('cal', 16, 1.3) + '<b>18 Aug 2026</b> · FY27 Q3</div><span class="nx-vr"></span>' + user() + '</div>';
      /* the sections: labelled icons in the margin, level with the page's top; pointing at one lists its pages */
      var rail = el('nav', 'nx-rail'); rail.innerHTML = SEC.map(function (s) { return '<div class="nx-t' + (s[0] === h.sec ? ' on' : '') + (s[0] === 'ib' ? ' hov' : '') + '"><span class="nx-q">' + ic(s[0], 20) + '</span><span>' + s[1] + '</span></div>'; }).join(''); document.body.appendChild(rail);
      var pop = el('div', 'nx-pop'); pop.innerHTML = '<div class="nx-ph">Install base</div><div class="nx-pl">' + LINE.ib + '</div>' + PAGES.ib.map(function (p, i) { return '<div class="nx-pr' + (i === 2 ? ' hov' : '') + '">' + p[0] + '</div>'; }).join(''); document.body.appendChild(pop);
      b = rail.children[3]; pop.style.top = Math.round(rect(b).top - 8) + 'px';
      /* one line: the section, then its pages, then the window */
      bn.innerHTML = '<div class="nx-bar"><div class="nx-st">' + ic(h.sec, 18, 1.4) + SEC.filter(function (s) { return s[0] === h.sec; })[0][1] + '</div><span class="nx-dv"></span><div class="nx-tabs">' + tabs(h, '') + '</div>' + seg(h.win, true) + '</div>';
      cursor(262, Math.round(rect(b).top) + 134);
    }
    return { here: h };
  };
})();
