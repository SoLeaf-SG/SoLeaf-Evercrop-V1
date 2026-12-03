/* EverCrop — shared public-site behaviour: icons, header/footer, chat demo, tree, map */

document.querySelector('.app-skip')?.addEventListener('click', event => {
  event.preventDefault();
  document.getElementById('main-content')?.focus();
});

const ICONS = {
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  tree: '<path d="M12 22v-7"/><path d="M9 15h6"/><path d="M12 3a5 5 0 0 0-5 5 4 4 0 0 0-2 7h14a4 4 0 0 0-2-7 5 5 0 0 0-5-5Z"/>',
  drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  bot: '<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
function paintIcons(root = document) {
  root.querySelectorAll('i[data-i]').forEach(el => { el.outerHTML = icon(el.dataset.i); });
}

const LOGO = `<a href="index.html" class="logo" aria-label="EverCrop home"><span class="logo-mark">${icon('sprout')}</span>EverCrop</a>`;

function renderChrome() {
  const page = document.body.dataset.page;
  const header = document.querySelector('[data-header]');
  if (header) {
    const links = [['index.html', 'Home', 'home'], ['farms.html', 'For Farms', 'farms'], ['shoppers.html', 'For Shoppers', 'shoppers'], ['contact.html', 'Contact', 'contact']];
    header.outerHTML = `
    <header class="header">
      <div class="container">
        ${LOGO}
        <nav class="nav" aria-label="Main">
          ${links.map(([href, label, key]) => `<a href="${href}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
          <a href="login.html" class="nav-login">Log in</a>
        </nav>
        <div class="header-cta">
          <a href="login.html" class="btn btn-ghost btn-sm">Log in</a>
          <a href="register.html" class="btn btn-primary btn-sm">Get started</a>
          <button class="menu-btn" aria-label="Open menu" aria-expanded="false">${icon('menu')}</button>
        </div>
      </div>
    </header>`;
    const h = document.querySelector('.header');
    const btn = h.querySelector('.menu-btn');
    btn.addEventListener('click', () => {
      const open = h.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      btn.innerHTML = icon(open ? 'close' : 'menu');
    });
  }
  const footer = document.querySelector('[data-footer]');
  if (footer) {
    footer.outerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div style="display:grid;gap:12px;align-content:start">
            ${LOGO}
            <p class="muted" style="max-width:34ch;font-size:14.5px">WhatsApp farm sales automation &amp; direct local harvests in Singapore.</p>
          </div>
          <div><h4>Product</h4><ul><li><a href="farms.html">For Farms</a></li><li><a href="shoppers.html">For Shoppers</a></li><li><a href="shoppers.html#tree">Tree Rewards</a></li></ul></div>
          <div><h4>Portal</h4><ul><li><a href="login.html">Log in</a></li><li><a href="register.html">Register</a></li><li><a href="forgot-password.html">Reset password</a></li></ul></div>
          <div><h4>Company</h4><ul><li><a href="contact.html">Contact</a></li><li><a href="terms.html">Terms</a></li><li><a href="privacy.html">Privacy</a></li></ul></div>
        </div>
        <div class="footer-bottom"><span>© ${new Date().getFullYear()} SoLeaf. All rights reserved.</span></div>
      </div>
    </footer>`;
  }
}

/* Reveal on scroll */
function initReveal() {
  const els = [...document.querySelectorAll('.reveal')];
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const showVisible = () => els.forEach(el => {
    if (el.classList.contains('in')) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < innerHeight * 1.05 && rect.bottom > -40) el.classList.add('in');
  });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .02, rootMargin: '0px 0px 120px 0px' });
  els.forEach(e => io.observe(e));
  showVisible();
  addEventListener('scroll', showVisible, { passive: true });
  addEventListener('hashchange', () => requestAnimationFrame(showVisible));
}

/* WhatsApp chat demo (hero live AI preview) */
const CHAT = [
  { from: 'out', html: 'Hi! Still got fresh kailan &amp; cherry tomatoes today?' },
  { from: 'in', html: 'Morning! 🌱 Cut this morning at Kranji Block B:<div class="chips"><span>Kai Lan · S$2.80 (14 left)</span><span>Cherry Tomato · S$4.20</span><span>Bayam · S$2.50</span></div>' },
  { from: 'out', html: '2 kailan and 1 cherry tomato, pickup 5pm' },
  { from: 'in', html: 'Reserved for 5pm pickup:<div class="order"><div><span>Kai Lan × 2</span><span>S$5.60</span></div><div><span>Cherry Tomato × 1</span><span>S$4.20</span></div><div class="total"><span>PayNow Total</span><span>S$9.80</span></div></div>PayNow UEN 202418920K sent.' },
  { from: 'out', html: 'Paid! Screenshot sent 👍' },
  { from: 'in', html: 'Payment verified ✅ Order #EC-1048 confirmed.<br>+30 💧 added to your reward tree!' }
];
function initChat() {
  const body = document.querySelector('[data-chat]');
  if (!body) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const add = (m, instant = false) => {
    const el = document.createElement('div');
    el.className = `msg ${m.from}`;
    if (instant) el.style.animation = 'none';
    el.innerHTML = `${m.html}<small>${time()}${m.from === 'out' ? ' ✓✓' : ''}</small>`;
    body.appendChild(el);
  };
  const scrollDown = () => { body.scrollTop = body.scrollHeight; };
  if (reduce) { CHAT.forEach(m => add(m, true)); scrollDown(); return; }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async function loop() {
    for (;;) {
      body.innerHTML = '';
      CHAT.slice(0, 3).forEach(m => add(m, true));
      scrollDown();
      await wait(1400);
      for (const m of CHAT.slice(3)) {
        if (m.from === 'in') {
          const t = document.createElement('div');
          t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>';
          body.appendChild(t); scrollDown(); await wait(850); t.remove();
        } else await wait(650);
        add(m); scrollDown(); await wait(800);
      }
      await wait(3600);
    }
  })();
}

/* Farm dashboard demo (farms page) — WhatsApp orders land live: feed, counters and stock update, then loop */
const DASH_ITEMS = [{ name: 'Kai Lan · 300g', sold: 36, total: 60 }, { name: 'Tomato · 250g', sold: 14, total: 40 }, { name: 'Bayam · 300g', sold: 27, total: 32 }];
const DASH_ORDERS = [
  { who: 'Hui Min C.', item: 0, qty: 2, amt: 5.60, note: 'Pickup 5pm' },
  { who: 'Marcus O.', item: 2, qty: 2, amt: 5.00, note: 'Tampines drop' },
  { who: 'Wei Jie T.', item: 1, qty: 1, amt: 4.20, note: 'Pickup 6pm' },
  { who: 'Priya S.', item: 0, qty: 3, amt: 8.40, note: 'Bedok group' },
  { who: 'Aaron L.', item: 2, qty: 3, amt: 7.50, note: 'Pickup 5pm' },
  { who: 'Siti N.', item: 1, qty: 2, amt: 8.40, note: 'Punggol drop' }
];
function initFarmDash() {
  const box = document.querySelector('[data-farm-dash]');
  if (!box) return;
  const fmt = n => 'S$' + Math.round(n).toLocaleString('en-SG');
  const sumOf = k => DASH_ORDERS.reduce((s, o) => s + o[k], 0);
  const END = { orders: 128, rev: 2940 };
  // Rendered as a browser window showing the farm portal, the desktop twin of the home page's phone mockup
  box.className = 'browser';
  box.removeAttribute('style');
  box.innerHTML = `
    <div class="browser-bar"><span class="dots"><i></i><i></i><i></i></span><span class="url">${icon('lock')}evercrop.sg/portal</span></div>
    <div class="browser-body">
      <aside class="mini-side" aria-hidden="true">
        <span class="logo-mark">${icon('sprout')}</span>
        ${['home', 'cart', 'box', 'chat', 'chart'].map((n, i) => `<span class="${i ? '' : 'on'}">${icon(n)}</span>`).join('')}
      </aside>
      <div class="dash-main">
        <div class="panel-head"><div><h2>Good morning, Mei</h2><small class="dash-sub">Kranji Greens · this week</small></div><span class="badge ok live">Live sync</span></div>
        <div class="stats dash-stats">
          <div class="stat card"><span>Orders</span><strong data-k="orders"></strong><em>+24% vs last week</em></div>
          <div class="stat card"><span>Revenue</span><strong data-k="rev"></strong><em>Paid via PayNow</em></div>
          <div class="stat card wide-only"><span>Chats by AI</span><strong>96%</strong><em>412 messages answered</em></div>
        </div>
        <div class="dash-cols">
          <div class="dash-col"><div class="dash-label">Latest WhatsApp orders</div><div class="dash-feed" aria-live="off"></div></div>
          <div class="dash-col"><div class="dash-label">Harvest stock</div>
            ${DASH_ITEMS.map((it, i) => `<div class="stock-row" data-item="${i}"><div><b>${it.name}</b><span></span></div><div class="meter"><i></i></div></div>`).join('')}</div>
        </div>
      </div>
    </div>
    <div class="dash-note" role="status"></div>`;
  const $k = k => box.querySelector(`[data-k="${k}"]`), feed = box.querySelector('.dash-feed'), note = box.querySelector('.dash-note');
  const state = {};
  const setStock = (i, sold) => {
    const it = DASH_ITEMS[i], row = box.querySelector(`[data-item="${i}"]`), out = sold >= it.total;
    row.querySelector('span').innerHTML = out ? '<em class="sold-tag">Sold out · listing closed</em>' : `${sold} / ${it.total} kg sold`;
    row.querySelector('.meter i').style.width = Math.min(100, sold / it.total * 100) + '%';
    row.classList.toggle('sold', out);
  };
  const render = () => {
    $k('orders').textContent = state.orders; $k('rev').textContent = fmt(state.rev);
    DASH_ITEMS.forEach((_, i) => setStock(i, state.stock[i]));
  };
  const feedRow = (o, paid) => `<div class="feed-row"><span class="av">${o.who.slice(0, 2).toUpperCase()}</span>
    <div><b>${o.who}</b><small>${o.qty} × ${DASH_ITEMS[o.item].name} · S$${o.amt.toFixed(2)}</small></div>
    <span class="badge ${paid ? 'ok' : 'new'}">${paid ? 'Paid' : 'New'}</span></div>`;
  const reset = () => {
    state.orders = END.orders - DASH_ORDERS.length; state.rev = END.rev - sumOf('amt');
    state.stock = DASH_ITEMS.map(it => it.sold); render();
    feed.innerHTML = [{ who: 'Daniel K.', item: 1, qty: 2, amt: 8.40 }, { who: 'Farah M.', item: 0, qty: 1, amt: 2.80 }, { who: 'Kenneth T.', item: 2, qty: 2, amt: 5.00 }]
      .map(o => feedRow(o, true)).join('');
  };
  const showNote = (txt, ms = 2200) => { note.textContent = txt; note.classList.add('show'); return wait(ms).then(() => note.classList.remove('show')); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
  // count up the revenue so it visibly ticks rather than jumping
  const tween = (from, to, ms) => new Promise(res => {
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / ms); state.rev = from + (to - from) * p; $k('rev').textContent = fmt(state.rev); p < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reset();
    state.orders = END.orders; state.rev = END.rev;
    DASH_ORDERS.forEach(o => state.stock[o.item] += o.qty);
    feed.innerHTML = DASH_ORDERS.slice(-3).reverse().map(o => feedRow(o, true)).join('');
    render(); return;
  }
  (async function loop() {
    for (;;) {
      reset();
      await wait(1200);
      for (const o of DASH_ORDERS) {
        feed.insertAdjacentHTML('afterbegin', feedRow(o, false));
        while (feed.children.length > 3) feed.lastElementChild.remove();
        state.orders++; bump($k('orders')); $k('orders').textContent = state.orders;
        state.stock[o.item] += o.qty; setStock(o.item, state.stock[o.item]);
        await wait(900);
        const badge = feed.firstElementChild.querySelector('.badge');
        badge.className = 'badge ok'; badge.textContent = 'Paid';
        bump($k('rev')); await tween(state.rev, state.rev + o.amt, 600);
        if (state.stock[o.item] >= DASH_ITEMS[o.item].total) await showNote(`${DASH_ITEMS[o.item].name} sold out · chatbot stopped offering it`);
        await wait(1000);
      }
      await showNote('Harvest alert sent to 148 shoppers', 2600);
      await wait(1200);
    }
  })();
}

/* Tree — 5 growth stages, shared by home preview and shopper portal */
const TREE_STAGES = ['Seed', 'Sprout', 'Sapling', 'Young tree', 'Fruiting tree'];
// Leaf cluster: overlapping blobs shaded light top-left → dark bottom-right; grows out from its branch tip.
// Seeded random so the tree looks identical on every render.
const treeRnd = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280)(11);
function leafCluster(cx, cy, r, n, from, to, delay) {
  const blobs = [];
  for (let i = 0; i < n; i++) {
    const a = treeRnd() * Math.PI * 2, d = Math.sqrt(treeRnd()) * r * .75;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85, shade = ((y - cy) - (x - cx) * .5) / r;
    blobs.push({ x, y, rr: r * (.32 + treeRnd() * .22), shade });
  }
  blobs.sort((p, q) => q.shade - p.shade); // dark (back/bottom) first, highlights on top
  const fill = s => s > .25 ? 'lf3' : s > -.25 ? 'lf2' : 'lf1';
  return `<g class="part grow off" data-from="${from}" data-to="${to}" style="--d:${delay}s;transform-origin:${cx}px ${cy + r * .6}px">` +
    blobs.map(b => `<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.rr.toFixed(1)}" fill="url(#${fill(b.shade)})"/>`).join('') + '</g>';
}
const fruit = (x, y, delay, c = 'fr') =>
  `<g class="part grow off" data-from="4" style="--d:${delay}s;transform-origin:${x}px ${y - 6}px"><path d="M${x} ${y - 9} q1 4 0 4" stroke="#4a3322" stroke-width="1.2" fill="none"/><circle cx="${x}" cy="${y}" r="5.5" fill="url(#${c})"/></g>`;
const TREE_SVG = `
<svg class="tree-svg" viewBox="0 0 220 220" aria-hidden="true">
  <defs>
    <radialGradient id="lf1" cx="35%" cy="30%"><stop offset="0" stop-color="#9fc48c"/><stop offset="1" stop-color="#5a9e45"/></radialGradient>
    <radialGradient id="lf2" cx="35%" cy="30%"><stop offset="0" stop-color="#6fa16d"/><stop offset="1" stop-color="#2f6b37"/></radialGradient>
    <radialGradient id="lf3" cx="35%" cy="30%"><stop offset="0" stop-color="#3f7d3c"/><stop offset="1" stop-color="#1b4227"/></radialGradient>
    <radialGradient id="fr" cx="35%" cy="30%"><stop offset="0" stop-color="#ffb199"/><stop offset=".5" stop-color="#ef5b3c"/><stop offset="1" stop-color="#a8301c"/></radialGradient>
    <radialGradient id="fy" cx="35%" cy="30%"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".5" stop-color="#f5b83d"/><stop offset="1" stop-color="#b9781a"/></radialGradient>
    <linearGradient id="bark" x1="0" x2="1"><stop offset="0" stop-color="#3e2a1c"/><stop offset=".45" stop-color="#7a5638"/><stop offset="1" stop-color="#3a2618"/></linearGradient>
    <radialGradient id="soil" cy="20%"><stop offset="0" stop-color="#6b5038"/><stop offset="1" stop-color="#3b2b1e"/></radialGradient>
  </defs>
  <ellipse cx="110" cy="195" rx="74" ry="9" fill="rgba(92,72,40,.18)"/>
  <path d="M52 194 Q110 178 168 194 Z" fill="url(#soil)"/>
  <g class="crown">
    <g class="part grow off" data-from="0" data-to="0" style="transform-origin:110px 188px"><ellipse cx="110" cy="187" rx="6" ry="4" fill="#9a7650" transform="rotate(-20 110 187)"/><path d="M107 186 q3 -2 6 -1" stroke="#c9a77a" stroke-width="1" fill="none"/></g>
    <path class="part draw off" data-from="1" data-to="1" pathLength="1" d="M110 190 Q107 178 111 164" stroke="#538753" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g class="part grow off" data-from="1" data-to="1" style="--d:.6s;transform-origin:111px 165px"><path d="M111 165 Q96 162 90 150 Q104 148 111 165Z" fill="url(#lf1)"/><path d="M111 165 Q124 158 132 146 Q134 160 111 165Z" fill="url(#lf2)"/></g>
    <g class="trunk"><path d="M97 194 Q104 187 105 176 L107.5 92 Q110 87 112.5 92 L115 176 Q116 187 123 194 Z" fill="url(#bark)"/></g>
    ${leafCluster(110, 124, 18, 9, 2, 2, .7)}
    <path class="part draw off" data-from="3" pathLength="1" d="M108 142 Q92 128 74 110" stroke="#5a3e28" stroke-width="6" fill="none" stroke-linecap="round" style="--d:.5s"/>
    <path class="part draw off" data-from="3" pathLength="1" d="M112 130 Q130 118 148 100" stroke="#5a3e28" stroke-width="5.5" fill="none" stroke-linecap="round" style="--d:.6s"/>
    <path class="part draw off" data-from="3" pathLength="1" d="M109 112 Q100 98 92 84" stroke="#5a3e28" stroke-width="4" fill="none" stroke-linecap="round" style="--d:.7s"/>
    <path class="part draw off" data-from="3" pathLength="1" d="M111 106 Q122 92 130 76" stroke="#5a3e28" stroke-width="4" fill="none" stroke-linecap="round" style="--d:.75s"/>
    ${leafCluster(72, 106, 26, 12, 3, 9, 1.0)}
    ${leafCluster(150, 98, 28, 12, 3, 9, 1.1)}
    ${leafCluster(92, 80, 26, 12, 3, 9, 1.2)}
    ${leafCluster(130, 74, 28, 12, 3, 9, 1.3)}
    ${leafCluster(111, 62, 30, 14, 3, 9, 1.4)}
    ${fruit(96, 74, .2)}${fruit(128, 92, .45, 'fy')}${fruit(70, 112, .7)}${fruit(152, 106, .55)}${fruit(116, 54, .9, 'fy')}${fruit(140, 72, 1.05)}
  </g>
</svg>`;
function drawTree(container, stage) {
  let svg = container.querySelector('.tree-svg');
  if (!svg) {
    container.insertAdjacentHTML('afterbegin', TREE_SVG);
    svg = container.querySelector('.tree-svg');
    svg.getBoundingClientRect(); // flush styles so the first render animates from bare soil
  }
  svg.dataset.stage = stage;
  container.querySelectorAll('.part').forEach(p =>
    p.classList.toggle('off', stage < +p.dataset.from || stage > +(p.dataset.to ?? 9)));
}
function initTreePreview() {
  const box = document.querySelector('[data-tree-preview]');
  if (!box) return;
  const art = box.querySelector('[data-tree-art]'), label = box.querySelector('[data-tree-label]'),
        meter = box.querySelector('.meter i'), pct = box.querySelector('[data-tree-pct]');
  art.classList.add('tree-scene');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stage = reduce ? 3 : 0;
  let timer = 0;
  const STAGE_MS = [1600, 2200, 2200, 2600, 2800];
  const tabs = document.createElement('div');
  tabs.className = 'tree-stage-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Tree growth stages');
  const stageButtons = TREE_STAGES.map((name, index) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name.replace(' tree', '');
    b.addEventListener('click', () => { stage = index; step(); schedule(); });
    tabs.appendChild(b);
    return b;
  });
  const step = () => {
    drawTree(art, stage);
    const p = Math.round(stage / 4 * 100);
    label.textContent = TREE_STAGES[stage];
    meter.style.width = p + '%';
    pct.textContent = p === 100 ? 'Ready to harvest' : `${p}% grown`;
    stageButtons.forEach((b, i) => b.setAttribute('aria-pressed', i === stage));
  };
  const schedule = () => {
    clearTimeout(timer);
    if (reduce) return;
    timer = setTimeout(() => {
      if (!box.isConnected) return;
      if (!document.hidden) {
        stage = (stage + 1) % TREE_STAGES.length;
        step();
      }
      schedule();
    }, STAGE_MS[stage] || 2400);
  };
  label.setAttribute('aria-live', 'off');
  box.append(tabs);
  step();
  if (!reduce && 'IntersectionObserver' in window) {
    let started = false;
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting) && !started) {
        started = true;
        schedule();
        io.disconnect();
      }
    }, { threshold: .2 });
    io.observe(box);
  } else {
    schedule();
  }
}

/* Farm map */
const FARMS = [
  // x/y = position on the offline SVG fallback; lat/lng = real map (demo farms, approximate area centres)
  { id: 'kranji', name: 'Kranji Greens', area: 'Kranji', x: 214, y: 72, lat: 1.4262, lng: 103.7255, produce: ['Kai Lan', 'Bayam', 'Xiao Bai Cai'] },
  { id: 'lck', name: 'Lim Chu Kang Leafy Co.', area: 'Lim Chu Kang', x: 150, y: 92, lat: 1.4205, lng: 103.7000, produce: ['Lettuce', 'Kale'] },
  { id: 'neotiew', name: 'Neo Tiew Hydro Farm', area: 'Neo Tiew', x: 118, y: 128, lat: 1.4075, lng: 103.7105, produce: ['Cherry Tomato', 'Herbs'] },
  { id: 'tengah', name: 'Tengah Herb Lab', area: 'Sungei Tengah', x: 178, y: 146, lat: 1.3850, lng: 103.7200, produce: ['Basil', 'Mint', 'Microgreens'] },
  { id: 'punggol', name: 'Punggol Rooftop Farm', area: 'Punggol', x: 446, y: 102, lat: 1.4045, lng: 103.9020, produce: ['Chye Sim', 'Spinach'] }
];
const pinAttrs = f => `class="pin" data-id="${f.id}" tabindex="0" role="button" aria-label="${f.name}, ${f.area}"`;
// Leaflet from CDN with SRI; resolves false if offline/blocked so the SVG fallback stays
function loadLeaflet() {
  if (window.L) return Promise.resolve(true);
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    integrity: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=', crossOrigin: '' });
  document.head.appendChild(css);
  return new Promise(res => document.head.appendChild(Object.assign(document.createElement('script'), {
    src: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', integrity: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=', crossOrigin: '',
    onload: () => res(true), onerror: () => res(false) })));
}
function initMap() {
  const map = document.querySelector('[data-map]');
  if (!map) return;
  const list = document.querySelector('[data-farm-list]');
  // Offline fallback first: hand-drawn outline, not to scale. Upgraded to OneMap below when Leaflet loads.
  map.innerHTML = `
  <svg viewBox="0 0 600 320" role="group" aria-label="Map of illustrative Singapore farm listings">
    <path class="island" d="M34 168 C40 140 70 120 100 104 C130 86 160 66 196 58 C226 50 250 40 276 46 C300 52 318 66 344 70 C380 74 410 68 446 76 C486 84 520 104 548 128 C566 144 572 166 556 182 C536 198 500 200 470 206 C440 212 420 232 388 246 C352 262 314 276 276 274 C240 272 214 256 186 246 C150 234 116 236 86 226 C58 216 30 198 34 168 Z"/>
    <path class="island" d="M488 60 C504 54 528 56 540 64 C536 74 512 76 494 72 Z"/>
    <path class="island" d="M560 92 C572 86 588 90 590 102 C584 112 568 110 560 104 Z"/>
    <text x="290" y="180" fill="rgba(21,128,61,.26)" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="14" letter-spacing="6" text-anchor="middle">SINGAPORE</text>
    ${FARMS.map(f => `<g ${pinAttrs(f)}>
      <circle class="ring" cx="${f.x}" cy="${f.y}" r="8"/><circle class="dot" cx="${f.x}" cy="${f.y}" r="7"/></g>`).join('')}
  </svg>`;
  if (list) list.innerHTML = FARMS.map(f => `
    <button class="farm-item card" data-id="${f.id}">
      <b>${f.name}</b><span>${f.area}</span>
      <div class="farm-tags">${f.produce.map(p => `<i>${p}</i>`).join('')}</div>
    </button>`).join('');
  let lmap = null;
  const select = (id, pan) => {
    document.querySelectorAll('.pin, .farm-item').forEach(el => {
      const active = el.dataset.id === id;
      el.classList.toggle('active', active);
      el.setAttribute('aria-pressed', active);
    });
    map.dispatchEvent(new CustomEvent('farmselect', { detail: id }));
    const f = FARMS.find(x => x.id === id);
    if (lmap && pan) lmap.panTo([f.lat, f.lng]);
  };
  const bind = els => els.forEach(el => {
    const go = () => select(el.dataset.id, el.classList.contains('farm-item'));
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  bind(document.querySelectorAll('.pin, .farm-item'));
  select(FARMS[0].id);

  loadLeaflet().then(ok => {
    if (!ok) return;
    const active = (document.querySelector('.farm-item.active') || {}).dataset?.id || FARMS[0].id;
    map.innerHTML = '<div class="leaflet-host" role="region" aria-label="Map of illustrative Singapore farm listings"></div>';
    map.classList.add('live');
    const sg = L.latLngBounds([1.144, 103.535], [1.494, 104.502]);
    lmap = L.map(map.firstElementChild, { scrollWheelZoom: false, maxBounds: sg, minZoom: 11, maxZoom: 18 });
    // OneMap basemap: free, no key; attribution is required by SLA's terms
    L.tileLayer('https://www.onemap.gov.sg/maps/tiles/Grey/{z}/{x}/{y}.png', {
      detectRetina: true, maxZoom: 19, minZoom: 11, bounds: [[1.16, 103.59], [1.48, 104.1]], // skip OneMap's off-island frame tiles
      attribution: '<img src="https://www.onemap.gov.sg/web-assets/images/logo/om_logo.png" alt="" style="display:inline;height:16px;width:16px;vertical-align:middle"> <a href="https://www.onemap.gov.sg/" target="_blank" rel="noopener noreferrer">OneMap</a> &copy; contributors | <a href="https://www.sla.gov.sg/" target="_blank" rel="noopener noreferrer">Singapore Land Authority</a>'
    }).addTo(lmap);
    const icon = f => L.divIcon({ className: 'pin-icon', iconSize: [22, 22], html: `<span ${pinAttrs(f)}><i class="ring"></i><i class="dot"></i></span>` });
    FARMS.forEach(f => L.marker([f.lat, f.lng], { icon: icon(f), keyboard: false, title: f.name }).addTo(lmap));
    const fit = () => lmap.fitBounds(FARMS.map(f => [f.lat, f.lng]), { padding: [40, 40] });
    fit();
    // The portal builds the map inside a hidden tab (0×0), so redraw and re-fit once it is actually shown or resized
    let wasHidden = !map.offsetWidth;
    new ResizeObserver(() => {
      if (!map.offsetWidth) { wasHidden = true; return; }
      lmap.invalidateSize();
      if (wasHidden) { wasHidden = false; fit(); }
    }).observe(map);
    bind(map.querySelectorAll('.pin'));
    select(active);
  });
}

/* Scroll-to-top button, every page */
function initToTop() {
  const b = document.createElement('button');
  b.className = 'to-top'; b.setAttribute('aria-label', 'Back to top'); b.innerHTML = icon('up');
  b.addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  document.body.appendChild(b);
  const update = () => b.classList.toggle('show', scrollY > 480);
  addEventListener('scroll', update, { passive: true });
  update();
}

async function requestAI(payload) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(response.status === 429
      ? 'AI chat is busy. Please try again shortly.'
      : 'AI chat is temporarily unavailable. Please try again.');
  }
  return data;
}

function localBotReply(question, context = {}, language = 'en') {
  const q = String(question || '').toLowerCase();
  const has = (...terms) => terms.some(t => q.includes(t));
  const summary = typeof context?.summary === 'string' ? context.summary.trim() : '';

  if (language === 'zh') {
    if (has('price', 'plan', 'starter', 'growth', 'standard', '价格', '配套', '费用')) {
      return '**农场方案：**\n• **Starter** — S$29/月（前 3 个月）\n• **Standard** — S$44/月（年付 S$39/月）\n• **Growth** — S$59/月（年付 S$49/月）\n\n消费者完全**免费**下单。';
    }
    if (has('tree', 'water', 'reward', '浇水', '树', '奖励')) {
      return '**种植树奖励：** 每笔订单 +30 水滴，每日签到 +5 水滴，成功邀请好友 +50 水滴。种满即可解锁免费新鲜蔬菜盒。';
    }
    if (has('order', 'shop', 'buy', '下单', '购买', '菜篮')) {
      return '通过 **WhatsApp AI 客服** 直接询问农场今日采摘并获取 PayNow 二维码，或前往商店直接选购本地农场蔬菜。';
    }
    if (summary && has('stock', 'sales', 'summary', 'portal', '库存', '订单')) {
      return `**当前后台摘要：**\n${summary}`;
    }
    return '**EverCrop** 全天候自动回复农场 WhatsApp 询价、同步实时库存并发送 PayNow 收款码，让消费者以农场直售价购买本地鲜蔬。';
  }

  if (language === 'ms') {
    if (has('price', 'plan', 'harga', 'pelan', 'starter', 'standard', 'growth')) {
      return '**Pelan untuk ladang:**\n• **Starter** — S$29/bln (3 bulan pengenalan)\n• **Standard** — S$44/bln (atau S$39/bln tahunan)\n• **Growth** — S$59/bln (atau S$49/bln tahunan)\n\nPembeli menggunakan EverCrop secara **percuma**.';
    }
    if (has('tree', 'water', 'reward', 'pokok', 'air', 'ganjaran')) {
      return '**Ganjaran Pokok:** +30 air setiap pesanan, +5 daftar masuk harian, +50 setiap rujukan rakan. Pokok matang membuka kotak hasil percuma.';
    }
    if (summary && has('stock', 'order', 'stok', 'pesanan', 'portal')) {
      return `**Ringkasan portal semasa:**\n${summary}`;
    }
    return '**EverCrop** mengautomasikan balas WhatsApp ladang 24/7, menyegerakkan stok terus dan menghantar kod PayNow supaya pembeli dapat harga terus dari ladang.';
  }

  if (language === 'ta') {
    if (has('price', 'plan', 'விலை', 'திட்டம்', 'starter', 'standard', 'growth')) {
      return '**பண்ணை திட்டங்கள்:**\n• **Starter** — S$29/மாதம் (முதல் 3 மாதங்கள்)\n• **Standard** — S$44/மாதம் (ஆண்டுக்கு S$39/மாதம்)\n• **Growth** — S$59/மாதம் (ஆண்டுக்கு S$49/மாதம்)\n\nவாடிக்கையாளர்களுக்கு **இலவசம்**.';
    }
    if (has('tree', 'water', 'reward', 'மரம்', 'தண்ணீர்', 'பரிசு')) {
      return '**மரப் பரிசு:** ஆர்டருக்கு +30 நீர், தினசரி +5 நீர், பரிந்துரைக்கு +50 நீர். முழுமையாக வளர்ந்த மரம் இலவச காய்கறி பெட்டியைத் தரும்.';
    }
    if (summary && has('stock', 'order', 'ஸ்டாக்', 'ஆர்டர்')) {
      return `**தற்போதைய விவரம்:**\n${summary}`;
    }
    return '**EverCrop** WhatsApp ஆர்டர்கள், நேரடி ஸ்டாக் மற்றும் PayNow கட்டணத்தை 24/7 தானியக்கமாக்குகிறது.';
  }

  if (summary && has('my ', 'dashboard', 'portal', 'summary', 'current stock', 'pending', 'how many')) {
    return `**Here’s your current portal snapshot:**\n${summary}`;
  }
  if (has('whatsapp', 'ai ', 'ai sales', 'automate', 'automation', 'how it works', 'how does', 'desk', 'concierge')) {
    return '**EverCrop AI Sales Desk** runs 24/7 on WhatsApp for partner farms:\n• Replies instantly with today’s freshly harvested produce and pack prices\n• Syncs live farm stock as customers place orders (preventing overselling)\n• Sends an instant **PayNow QR** checkout in under 30 seconds with 0% middleman markup';
  }
  if (has('price', 'pricing', 'plan', 'cost', 'fee', 'starter', 'standard', 'growth', 'annual', 'month')) {
    return '**Farm plans (0% commission):**\n• **Starter** — S$29/month for the first 3 months (AI WhatsApp desk & stock sync)\n• **Standard** — S$44/month (or **S$39/mo** billed annually, broadcast alerts & 750 orders/mo)\n• **Growth** — S$59/month (or **S$49/mo** billed annually, unlimited orders, insights & farm map listing)\n\nShoppers always browse and order **for free**.';
  }
  if (has('tree', 'reward', 'water', 'watering', 'free box', 'referral', 'point')) {
    return '**Tree Rewards** lets shoppers grow a digital tree with every local harvest order:\n• **+30 water** per completed farm order\n• **+5 water** on daily check-in\n• **+50 water** for each referred friend\nReach full bloom to unlock a **free Harvest Box** reward.';
  }
  if (has('order', 'shop', 'buy', 'produce', 'harvest', 'box', 'fresh', 'deliver', 'pickup', 'paynow')) {
    return '**Two ways to buy direct from Singapore farms:**\n1. **WhatsApp AI chat** — Ask a farm what was harvested today and get a live PayNow QR in seconds.\n2. **Direct Storefront** — Browse greens (often up to 30% below supermarket retail) or build a Harvest Box for self-pickup or islandwide delivery.';
  }
  if (has('join', 'register', 'sign up', 'onboard', 'become a farm', 'partner', 'demo', 'login', 'contact', 'email')) {
    return 'Farms can go live in under 10 minutes: head to **Register**, pick the **Farm** role, and add your daily cuts.\nWant to preview first? Open **Log in** and click **Demo Farm** or **Demo Shopper**, or email **soleaf.co@gmail.com**.';
  }
  return 'I can help with **EverCrop AI WhatsApp sales**, **farm pricing plans** (from S$29/mo), **ordering farm-fresh produce**, and **Tree Rewards**. Tap a topic below or ask a question.';
}

async function getAIReply(messages, context) {
  const { answer } = await requestAI({ messages, ...context });
  if (typeof answer !== 'string') throw new Error('AI chat returned no answer.');
  return answer;
}

function initBot() {
  if (!document.querySelector('.header')) return;
  mountBot({
    quick: ['How AI sales work', 'Farm pricing', 'How to order produce', 'Tree rewards'],
    greeting: "Hi! I'm the **EverCrop AI Assistant**. Ask how WhatsApp sales automation works for farms, or how shoppers buy local harvests."
  });
}

const BOT_LABELS = {
  en: { status: 'Online · AI concierge', input: 'Ask about AI sales, pricing, or orders…', open: 'Open chat assistant', close: 'Close chat', reset: 'New chat', send: 'Send', wait: 'Thinking', error: 'I couldn’t reply just now. Please try again.' },
  zh: { status: '在线 · AI 助手', input: '你的消息', open: '打开聊天助手', close: '关闭聊天', reset: '新对话', send: '发送', wait: '正在回复', error: '暂时无法回复。请重试。' },
  ms: { status: 'Dalam talian · AI concierge', input: 'Mesej anda', open: 'Buka pembantu sembang', close: 'Tutup sembang', reset: 'Sembang baharu', send: 'Hantar', wait: 'Menunggu jawapan', error: 'Saya tidak dapat menjawab sekarang. Sila cuba lagi.' },
  ta: { status: 'ஆன்லைன் · AI உதவியாளர்', input: 'உங்கள் செய்தி', open: 'உரையாடல் உதவியாளரைத் திறக்கவும்', close: 'உரையாடலை மூடவும்', reset: 'புதிய உரையாடல்', send: 'அனுப்பு', wait: 'பதிலுக்காகக் காத்திருக்கிறது', error: 'இப்போது பதிலளிக்க முடியவில்லை. மீண்டும் முயலவும்.' }
};

/* Floating chat widget, shared by the public site and both portals */
function mountBot({ title = 'EverCrop Assistant', placeholder = 'Ask a question…', quick, greeting, getLanguage = () => 'en', getContext, translations = {} }) {
  document.body.classList.add('has-bot');
  document.body.insertAdjacentHTML('beforeend', `
    <button class="bot-launch" aria-label="Open chat assistant" aria-expanded="false">${icon('chat')}</button>
    <section class="bot" role="dialog" aria-label="${title}">
      <div class="bot-head">
        <span class="bot-avatar" aria-hidden="true">${icon('sprout')}</span>
        <div class="bot-head-copy"><b>${title}</b><span data-bot-status></span></div>
        <div class="bot-head-actions">
          <button type="button" class="bot-head-btn bot-reset" aria-label="New chat" title="New chat">${icon('reset')}</button>
          <button type="button" class="bot-head-btn bot-close" aria-label="Close chat" title="Close">${icon('close')}</button>
        </div>
      </div>
      <div class="bot-body" aria-live="polite"></div>
      <div class="bot-quick">${quick.map(q => `<button type="button">${q}</button>`).join('')}</div>
      <form class="bot-form"><input name="q" placeholder="${placeholder}" autocomplete="off" maxlength="2000" aria-label="Your message"><button aria-label="Send">${icon('send')}</button></form>
    </section>`);
  const panel = document.querySelector('.bot'), launch = document.querySelector('.bot-launch'),
        body = panel.querySelector('.bot-body'), form = panel.querySelector('.bot-form');
  const messages = [];
  let conversationLanguage, localizedGreeting, labels;
  const input = form.elements.q;
  const send = form.querySelector('button');
  const reset = panel.querySelector('.bot-reset');
  const close = panel.querySelector('.bot-close');
  const shortcuts = panel.querySelectorAll('.bot-quick button');
  const say = (content, from, format = 'text') => {
    const m = document.createElement('div');
    m.className = `bot-msg ${from}`;
    if (format === 'ai') {
      // Render only bold spans. All model output enters the DOM as text.
      content.split(/\*\*([^*\r\n]+)\*\*/).forEach((part, index) => {
        if (index % 2 === 0) {
          m.append(part);
        } else {
          const bold = document.createElement('strong');
          bold.textContent = part;
          m.appendChild(bold);
        }
      });
    } else {
      m.textContent = content;
    }
    body.appendChild(m); body.scrollTop = body.scrollHeight;
  };
  const resetConversation = () => {
    messages.length = 0;
    body.replaceChildren();
    if (localizedGreeting) say(localizedGreeting, 'in', 'ai');
  };
  const syncLanguage = () => {
    const preference = getLanguage();
    const language = Object.hasOwn(BOT_LABELS, preference) ? preference : 'en';
    if (language === conversationLanguage) return;
    conversationLanguage = language;
    labels = BOT_LABELS[language];
    const [intro, ...suggestions] = translations[language] || [greeting, ...quick];
    localizedGreeting = intro;
    panel.lang = language;
    panel.querySelector('[data-bot-status]').textContent = labels.status;
    input.placeholder = language === 'en' ? (placeholder === 'Ask a question…' ? labels.input : placeholder) : labels.input;
    input.setAttribute('aria-label', labels.input);
    send.setAttribute('aria-label', labels.send);
    reset.setAttribute('aria-label', labels.reset);
    reset.setAttribute('title', labels.reset);
    close.setAttribute('aria-label', labels.close);
    close.setAttribute('title', labels.close);
    launch.setAttribute('aria-label', panel.classList.contains('open') ? labels.close : labels.open);
    shortcuts.forEach((button, index) => { button.textContent = suggestions[index] || ''; });
    messages.length = 0;
    body.replaceChildren();
    if (panel.classList.contains('open')) say(localizedGreeting, 'in', 'ai');
  };
  const ask = async q => {
    q = q.trim();
    if (!q || send.disabled) return;
    syncLanguage();
    const language = conversationLanguage;
    input.value = '';
    send.disabled = true;
    shortcuts.forEach(button => { button.disabled = true; });
    say(q, 'out', 'text');
    const t = document.createElement('div');
    t.className = 'typing';
    t.setAttribute('aria-label', labels.wait);
    t.innerHTML = '<i></i><i></i><i></i>';
    body.appendChild(t);
    body.scrollTop = body.scrollHeight;
    try {
      const question = { role: 'user', content: q };
      const ctx = getContext?.() || {};
      let answer;
      try {
        answer = await getAIReply([...messages, question], { ...ctx, language });
      } catch (err) {
        if (err?.message === 'AI chat is busy. Please try again shortly.') throw err;
        answer = localBotReply(q, ctx, language);
      }
      if (!t.isConnected) return;
      messages.push(question, { role: 'assistant', content: answer });
      if (messages.length > 8) messages.splice(0, 2);
      say(answer, 'in', 'ai');
    } catch (error) {
      if (!t.isConnected) return;
      say(language === 'en' && error.message === 'AI chat is busy. Please try again shortly.'
        ? error.message
        : labels.error, 'in', 'text');
      if (!input.value) input.value = q;
    } finally {
      t.remove();
      send.disabled = false;
      shortcuts.forEach(button => { button.disabled = false; });
    }
  };
  const toggle = open => {
    syncLanguage();
    panel.classList.toggle('open', open);
    launch.setAttribute('aria-expanded', open);
    launch.setAttribute('aria-label', open ? labels.close : labels.open);
    launch.innerHTML = icon(open ? 'close' : 'chat');
    if (open) {
      if (!body.children.length) say(localizedGreeting, 'in', 'ai');
      input.focus();
    }
  };
  launch.addEventListener('click', () => toggle(!panel.classList.contains('open')));
  reset.addEventListener('click', () => { resetConversation(); input.focus(); });
  close.addEventListener('click', () => { toggle(false); launch.focus(); });
  shortcuts.forEach(button => button.addEventListener('click', () => ask(button.textContent)));
  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) toggle(false); });
  document.querySelector('[data-notify]')?.addEventListener('change', syncLanguage);
  syncLanguage();
}

renderChrome();
paintIcons();
initReveal();
initChat();
initFarmDash();
initTreePreview();
initMap();
initToTop();
initBot();
