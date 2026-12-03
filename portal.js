/* EverCrop — portal pages (farm + shopper). Demo data only. */

const kind = document.body.dataset.portal;
const $ = s => document.querySelector(s);
const toast = msg => {
  const t = $('.toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
};

(async () => {
  const user = await EC.current();
  if (!user) return location.replace('login.html');
  if (user.role !== kind) return location.replace(user.role === 'farm' ? 'portal-farm.html' : 'portal-shopper.html');

  renderUserMenu(user);
  buildTabbar();
  fillUser(user);
  document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', EC.logout));
  document.querySelectorAll('[data-soon]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast('Coming soon'); }));

  kind === 'farm' ? farm(user) : shopper(user);
  document.body.hidden = false;
})();

function fillUser(user) {
  const initials = user.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const set = (sel, v) => document.querySelectorAll(sel).forEach(el => el.textContent = v);
  set('[data-user-email]', user.email);
  set('[data-user-name]', user.name);
  set('[data-user-first]', user.name.split(' ')[0]);
  set('[data-user-initials]', initials);
  set('[data-farm-name]', user.farm || 'Your farm');
}

/* Mobile: the sidebar is hidden, so mirror its links in a bottom tab bar */
function buildTabbar() {
  const links = [...document.querySelectorAll('.side nav a:not([hidden]):not([data-no-tabbar])')];
  if (!links.length) return;
  const bar = document.createElement('nav');
  bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Portal');
  links.forEach(a => {
    const c = a.cloneNode(true);
    c.innerHTML = `${a.querySelector('svg').outerHTML}<span>${a.dataset.short || a.textContent.trim().replace(/ farms$/, '')}</span>`;
    bar.appendChild(c);
  });
  document.body.appendChild(bar);
  document.body.classList.add('has-tabbar');
}

/* Account row: avatar, name, role, log out. User text is filled later via textContent (data-user-*), never innerHTML. */
function renderUserMenu(user) {
  const role = user.role === 'farm' ? '<span data-farm-name></span>' : 'Shopper';
  document.querySelectorAll('[data-user-menu]').forEach(slot => {
    slot.innerHTML = `
    <div class="user-menu">
      <span class="av-circle" data-user-initials></span>
      <span class="user-meta"><b data-user-name></b><small>${role}</small></span>
      <button type="button" class="logout-btn" data-logout aria-label="Log out" title="Log out">${icon('logout')}</button>
    </div>`;
  });
}

/* ---------- Shared portal helpers ---------- */
const money = n => 'S$' + n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const LANGS = { en: 'English', zh: '中文', ms: 'Bahasa Melayu', ta: 'தமிழ்' };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); // for user text placed in HTML

/* Hash router: each sidebar link (#name) shows the matching [data-view] */
function initViews(fallback) {
  const views = [...document.querySelectorAll('[data-view]')];
  const hiddenRoutes = new Set([...document.querySelectorAll('.side nav a[hidden]')].map(link => link.hash.slice(1)));
  const show = () => {
    const want = location.hash.slice(1) || fallback;
    const matches = (v, route) => v.dataset.view === route || v.dataset.viewAlias === route;
    const view = !hiddenRoutes.has(want) && views.some(v => matches(v, want)) ? want : fallback;
    views.forEach(v => v.hidden = !matches(v, view));
    document.querySelectorAll('.side nav a, .tabbar a, [data-nav-settings]').forEach(a => {
      const active = a.hash === '#' + view;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    scrollTo(0, 0);
  };
  addEventListener('hashchange', show);
  return show;
}

/* Language pills + notification switches; saves on every change */
function initPrefs(profile, key) {
  const nf = $('[data-notify]');
  Object.entries(profile.notify).forEach(([k, v]) => { if (nf[k]) nf[k].checked = v; });
  nf.lang.value = profile.lang || 'en';
  nf.addEventListener('change', e => {
    profile.notify = Object.fromEntries([...nf.querySelectorAll('input[type=checkbox]')].map(i => [i.name, i.checked]));
    profile.lang = nf.lang.value;
    EC.write(key, profile);
    toast(e.target.name === 'lang' ? `Language set to ${LANGS[profile.lang]}` : 'Notification preferences saved');
  });
}

/* Profile photo / farm logo: centre-cropped and shrunk to 256px so it fits in localStorage */
function initAvatar(profile, key, what) {
  const remove = $('[data-avatar-remove]');
  const paint = src => document.querySelectorAll('[data-user-initials]').forEach(el => {
    el.style.backgroundImage = src ? `url("${src}")` : '';
    el.classList.toggle('has-img', !!src);
  });
  paint(profile.avatar);
  remove.hidden = !profile.avatar;
  $('[data-avatar-input]').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return toast('Please choose a JPG, PNG or WebP image');
    if (file.size > 5 * 1024 * 1024) return toast('That image is over 5 MB');
    try {
      const img = await createImageBitmap(file);
      const s = Math.min(img.width, img.height), c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
      profile.avatar = c.toDataURL('image/jpeg', 0.85);
      EC.write(key, profile); paint(profile.avatar);
      remove.hidden = false;
      toast(`${what} updated`);
    } catch { toast('Could not read that image'); }
  });
  remove.addEventListener('click', () => {
    delete profile.avatar; EC.write(key, profile); paint(null);
    remove.hidden = true; toast(`${what} removed`);
  });
}

function farm(user) {
  const show = initViews('overview');
  const ordersKey = `ec_farm_orders_${user.email}`, stockKey = `ec_farm_stock_${user.email}`,
        botKey = `ec_bot_${user.email}`, profileKey = `ec_profile_${user.email}`;
  const total = o => o.items.reduce((n, i) => n + i.qty * i.price, 0);
  const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

  /* ---------- Data ---------- */
  const orders = EC.read(ordersKey, null) || [
    { id: '#1048', date: '28 Nov', customer: 'Hui Min C.', channel: 'WhatsApp', status: 'New', items: [{ name: 'Kai Lan', qty: 2, price: 2.8 }, { name: 'Bayam', qty: 2, price: 2.5 }] },
    { id: '#1047', date: '28 Nov', customer: 'Marcus O.', channel: 'Portal', status: 'New', items: [{ name: 'Xiao Bai Cai', qty: 3, price: 2.6 }] },
    { id: '#1046', date: '27 Nov', customer: 'Wei Jie T.', channel: 'WhatsApp', status: 'Awaiting payment', items: [{ name: 'Xiao Bai Cai', qty: 4, price: 2.6 }] },
    { id: '#1045', date: '27 Nov', customer: 'Priya S.', channel: 'WhatsApp', status: 'Delivering', items: [{ name: 'Bayam', qty: 3, price: 2.5 }] },
    { id: '#1044', date: '26 Nov', customer: 'Aaron L.', channel: 'Portal', status: 'Paid', items: [{ name: 'Kai Lan', qty: 2, price: 2.8 }, { name: 'Cherry Tomato', qty: 1, price: 4.2 }] },
    { id: '#1043', date: '25 Nov', customer: 'Nur A.', channel: 'WhatsApp', status: 'Completed', items: [{ name: 'Kai Lan', qty: 1, price: 2.8 }, { name: 'Bayam', qty: 1, price: 2.5 }] },
    { id: '#1042', date: '24 Nov', customer: 'Daniel K.', channel: 'WhatsApp', status: 'Completed', items: [{ name: 'Cherry Tomato', qty: 2, price: 4.2 }] },
    { id: '#1041', date: '23 Nov', customer: 'Hui Min C.', channel: 'WhatsApp', status: 'Completed', items: [{ name: 'Kai Lan', qty: 3, price: 2.8 }] }
  ];
  const stock = EC.read(stockKey, null) || [
    { id: 'kailan', name: 'Kai Lan', pack: '300 g', price: 2.8, stock: 18, sold: 42, listed: true },
    { id: 'bayam', name: 'Bayam', pack: '300 g', price: 2.5, stock: 6, sold: 30, listed: true },
    { id: 'xbc', name: 'Xiao Bai Cai', pack: '300 g', price: 2.6, stock: 13, sold: 12, listed: true },
    { id: 'tomato', name: 'Cherry Tomato', pack: '250 g', price: 4.2, stock: 22, sold: 18, listed: true }
  ];
  const bot = EC.read(botKey, null) || { online: true, pickup: true, hours: 'always', fee: 4, uen: '',
    greeting: `Hi! 👋 Welcome to ${user.farm || 'our farm'}. Here's what we harvested today:` };
  const CHATS = [
    ['Hui Min C.', 'Bot took order #1048 and sent a PayNow QR.', '2m'],
    ['Marcus O.', 'Bot answered: "Do you deliver to Tampines?"', '9m'],
    ['Wei Jie T.', 'Bot sent a payment reminder for #1046.', '1h'],
    ['Priya S.', 'Bot answered: "Is the bayam pesticide-free?"', '3h'],
    ['Daniel K.', 'Bot shared this week\'s harvest list.', 'Yesterday']
  ];
  const saveOrders = () => EC.write(ordersKey, orders), saveStock = () => EC.write(stockKey, stock);

  /* ---------- Orders ---------- */
  const NEXT = { New: ['Confirm', 'Awaiting payment'], 'Awaiting payment': ['Mark paid', 'Paid'], Paid: ['Send out', 'Delivering'], Delivering: ['Mark delivered', 'Completed'] };
  const BADGE = { New: 'new', 'Awaiting payment': 'wait', Paid: 'ok', Delivering: 'go', Completed: 'done' };
  const badge = s => `<span class="badge ${BADGE[s]}">${s}</span>`;
  const itemList = o => o.items.map(i => `${esc(i.name)} × ${i.qty}`).join(', ');
  let oFilter = 'All', oQuery = '';

  const paymentFor = { New: 'Due', 'Awaiting payment': 'Requested', Paid: 'Paid', Delivering: 'Paid', Completed: 'Paid' };
  const fulfilmentFor = { New: 'To confirm', 'Awaiting payment': 'On hold', Paid: 'To fulfil', Delivering: 'In transit', Completed: 'Completed' };
  const orderDialog = $('[data-order-detail]');
  function openOrderModal(order) {
    $('[data-order-detail-kicker]').textContent = `Order ${order.id}`;
    $('[data-order-detail-customer]').textContent = order.customer;
    $('[data-order-detail-meta]').innerHTML = `${esc(order.date)} · via <span class="badge ${order.channel === 'WhatsApp' ? 'ok' : 'go'}">${esc(order.channel)}</span>`;
    const nextAction = NEXT[order.status];
    $('[data-order-detail-body]').innerHTML = `
      <div class="order-modal-status">
        <div><span>Order status</span>${badge(order.status)}</div>
        <div><span>Payment</span><span class="badge ${paymentFor[order.status] === 'Paid' ? 'ok' : 'wait'}">${paymentFor[order.status]}</span></div>
        <div><span>Fulfilment</span><span class="badge ${BADGE[order.status]}">${fulfilmentFor[order.status]}</span></div>
      </div>
      <div class="order-modal-card">
        <div class="order-modal-sub">Items ordered</div>
        <ul class="order-modal-items">
          ${order.items.map(i => `<li>
            <div><b>${esc(i.name)}</b><small>${i.qty} × ${money(i.price)}</small></div>
            <strong>${money(i.qty * i.price)}</strong>
          </li>`).join('')}
        </ul>
        <div class="order-modal-total">
          <span>Order total <small>(0% fee kept)</small></span>
          <strong>${money(total(order))}</strong>
        </div>
      </div>
      <div class="order-modal-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-modal-close>Close</button>
        ${nextAction ? `<button type="button" class="btn btn-primary btn-sm" data-modal-advance="${esc(order.id)}">${nextAction[0]}</button>` : ''}
      </div>`;
    if (!orderDialog.open) orderDialog.showModal();
  }
  function renderOrders() {
    const count = s => orders.filter(o => o.status === s).length;
    $('[data-o-new]').textContent = count('New');
    $('[data-o-unpaid]').textContent = money(orders.filter(o => o.status === 'Awaiting payment').reduce((n, o) => n + total(o), 0));
    $('[data-o-revenue]').textContent = money(orders.reduce((n, o) => n + total(o), 0));
    // rebuilt each render so the counts stay current; keeps the chosen status selected
    $('[data-o-status]').innerHTML = ['All', ...Object.keys(BADGE)].map(s =>
      `<option value="${s}"${s === oFilter ? ' selected' : ''}>${s === 'All' ? 'All statuses' : s} (${s === 'All' ? orders.length : count(s)})</option>`).join('');
    const list = orders.filter(o => (oFilter === 'All' || o.status === oFilter) && (o.customer + o.id).toLowerCase().includes(oQuery));
    $('[data-o-empty]').hidden = list.length > 0;
    $('[data-orders]').innerHTML = list.map(o => `<tr>
      <td><button type="button" class="order-link" data-order="${esc(o.id)}">${esc(o.id)}</button></td><td>${o.date}</td><td>${esc(o.customer)}</td><td><span class="badge ${o.channel === 'WhatsApp' ? 'ok' : 'go'}">${esc(o.channel)}</span></td>
      <td class="wrap">${itemList(o)}</td><td>${money(total(o))}</td><td><span class="badge ${paymentFor[o.status] === 'Paid' ? 'ok' : 'wait'}">${paymentFor[o.status]}</span></td><td><span class="badge ${BADGE[o.status]}">${fulfilmentFor[o.status]}</span></td>
      <td>${NEXT[o.status] ? `<button type="button" class="btn btn-ghost btn-xs" data-advance="${o.id}">${NEXT[o.status][0]}</button>` : ''}</td></tr>`).join('');
  }
  $('[data-orders]').addEventListener('click', e => {
    const details = e.target.closest('[data-order]');
    if (details) {
      const order = orders.find(o => o.id === details.dataset.order);
      if (order) openOrderModal(order);
      return;
    }
    const b = e.target.closest('[data-advance]'); if (!b) return;
    const o = orders.find(x => x.id === b.dataset.advance);
    o.status = NEXT[o.status][1];
    saveOrders(); renderOrders(); renderOverview();
    toast(`${o.id} is now ${o.status}`);
  });
  orderDialog.addEventListener('click', e => {
    if (e.target === orderDialog || e.target.closest('[data-modal-close]')) {
      orderDialog.close();
      return;
    }
    const adv = e.target.closest('[data-modal-advance]');
    if (!adv) return;
    const o = orders.find(x => x.id === adv.dataset.modalAdvance);
    if (!o || !NEXT[o.status]) return;
    o.status = NEXT[o.status][1];
    saveOrders(); renderOrders(); renderOverview();
    openOrderModal(o);
    toast(`${o.id} is now ${o.status}`);
  });
  $('[data-o-status]').addEventListener('change', e => { oFilter = e.target.value; renderOrders(); });
  $('[data-o-search]').addEventListener('input', e => { oQuery = e.target.value.trim().toLowerCase(); renderOrders(); });

  /* ---------- Stock ---------- */
  const LOW = 10;
  const stockPhotos = { kailan: '0% 0%', bayam: '33.333% 0%', xbc: '66.667% 0%', tomato: '33.333% 50%' };
  let sFilter = 'All', sQuery = '';
  const afterStockChange = msg => { saveStock(); renderStock(); renderOverview(); renderPreview(); renderInsights(); if (msg) toast(msg); };

  function renderStock() {
    const listed = stock.filter(s => s.listed), low = stock.filter(s => s.stock < LOW);
    $('[data-s-listed]').textContent = `${listed.length} of ${stock.length}`;
    $('[data-s-packs]').textContent = listed.reduce((n, s) => n + s.stock, 0);
    $('[data-s-low]').textContent = low.length;
    $('[data-s-value]').textContent = money(listed.reduce((n, s) => n + s.stock * s.price, 0));
    const counts = { All: stock.length, Listed: listed.length, Hidden: stock.length - listed.length, 'Low stock': low.length };
    $('[data-s-status]').innerHTML = Object.entries(counts).map(([k, n]) => `<option value="${k}"${k === sFilter ? ' selected' : ''}>${k === 'All' ? 'All items' : k} (${n})</option>`).join('');
    const match = { All: () => true, Listed: s => s.listed, Hidden: s => !s.listed, 'Low stock': s => s.stock < LOW }[sFilter];
    const list = stock.filter(s => match(s) && s.name.toLowerCase().includes(sQuery));
    $('[data-s-empty]').hidden = list.length > 0;
    $('[data-stock]').innerHTML = list.map(s => {
      const all = s.sold + s.stock, n = esc(s.name);
      return `<article class="stock-card${s.listed ? '' : ' is-hidden'}">
        <div class="sc-head">
          <div class="stock-identity">
            ${stockPhotos[s.id] ? `<span class="crop-art stock-thumb" style="background-position:${stockPhotos[s.id]}" aria-hidden="true"></span>` : `<span class="icon-box stock-thumb">${icon('leaf')}</span>`}
            <div><b>${n}</b><span>${esc(s.pack)} pack</span></div>
          </div>
          <input type="checkbox" class="switch" ${s.listed ? 'checked' : ''} data-id="${s.id}" data-field="listed" aria-label="Sell ${n} on the chatbot">
        </div>
        <div class="sc-tags">
          <span class="badge ${s.listed ? 'ok' : 'done'}">${s.listed ? 'On sale' : 'Hidden'}</span>
          ${s.stock === 0 ? '<span class="badge wait">Sold out</span>' : s.stock < LOW ? '<span class="badge wait">Low stock</span>' : ''}
        </div>
        <div class="sc-sold">
          <div><span>Sold this week</span><b>${s.sold} of ${all}</b></div>
          <div class="meter"><i style="width:${all ? s.sold / all * 100 : 0}%"></i></div>
        </div>
        <div class="sc-fields">
          <label><span>Price (S$)</span><input class="cell-input" type="number" min="0.1" step="0.1" value="${s.price.toFixed(2)}" data-id="${s.id}" data-field="price"></label>
          <div class="sc-stepper"><span>In stock</span>
            <div class="stepper">
              <button type="button" data-step="-1" data-id="${s.id}" aria-label="One less ${n}">−</button>
              <input type="number" min="0" step="1" value="${s.stock}" data-id="${s.id}" data-field="stock" aria-label="${n} packs in stock">
              <button type="button" data-step="1" data-id="${s.id}" aria-label="One more ${n}">+</button>
            </div>
          </div>
        </div>
        <button type="button" class="sc-remove" data-remove="${s.id}">Remove item</button>
      </article>`;
    }).join('');
  }
  const grid = $('[data-stock]');
  grid.addEventListener('change', e => {
    const el = e.target, item = stock.find(s => s.id === el.dataset.id);
    if (!item || !el.dataset.field) return;
    if (el.dataset.field === 'listed') { item.listed = el.checked; return afterStockChange(`${item.name} ${el.checked ? 'is on sale' : 'is hidden from the chatbot'}`); }
    const v = Number(el.value), ok = el.dataset.field === 'price' ? v > 0 : Number.isInteger(v) && v >= 0;
    if (!ok) { toast(el.dataset.field === 'price' ? 'Price must be more than $0' : 'Stock must be a whole number'); return renderStock(); }
    item[el.dataset.field] = v;
    afterStockChange(`${item.name} updated`);
  });
  grid.addEventListener('click', e => {
    const step = e.target.closest('[data-step]'), rm = e.target.closest('[data-remove]');
    if (step) { const item = stock.find(s => s.id === step.dataset.id); item.stock = Math.max(0, item.stock + Number(step.dataset.step)); afterStockChange(); }
    if (rm) {
      const item = stock.find(s => s.id === rm.dataset.remove);
      if (!confirm(`Remove ${item.name} from your harvest list?`)) return;
      stock.splice(stock.indexOf(item), 1);
      afterStockChange(`${item.name} removed`);
    }
  });
  $('[data-s-status]').addEventListener('change', e => { sFilter = e.target.value; renderStock(); });
  $('[data-s-search]').addEventListener('input', e => { sQuery = e.target.value.trim().toLowerCase(); renderStock(); });

  const af = $('[data-add-item]'), addBtn = $('[data-add-toggle]');
  const setAdd = open => { af.hidden = !open; addBtn.setAttribute('aria-expanded', open); if (open) af.sname.focus(); };
  addBtn.addEventListener('click', () => setAdd(af.hidden));
  $('[data-add-cancel]').addEventListener('click', () => { af.reset(); af.querySelectorAll('input').forEach(i => setError(i, '')); setAdd(false); });
  af.querySelectorAll('input').forEach(i => i.addEventListener('input', () => setError(i, '')));
  af.addEventListener('submit', e => {
    e.preventDefault();
    const name = af.sname.value.trim(), pack = af.pack.value.trim(), price = Number(af.price.value), qty = Number(af.qty.value);
    let ok = setError(af.sname, name ? '' : 'Enter the produce name.');
    ok = setError(af.pack, pack ? '' : 'e.g. 300 g') && ok;
    ok = setError(af.price, price > 0 ? '' : 'Above $0') && ok;
    ok = setError(af.qty, Number.isInteger(qty) && qty > 0 ? '' : 'Whole number') && ok;
    if (!ok) return;
    stock.unshift({ id: 'i' + Date.now(), name, pack, price, stock: qty, sold: 0, listed: true });
    af.reset(); setAdd(false); sFilter = 'All';
    afterStockChange(`${name} added to this week's harvest`);
  });

  /* ---------- Chatbot ---------- */
  const bf = $('[data-bot-form]');
  bf.online.checked = bot.online; bf.pickup.checked = bot.pickup; bf.greeting.value = bot.greeting;
  bf.hours.value = bot.hours; bf.fee.value = bot.fee; bf.uen.value = bot.uen;
  function renderPreview() {
    const body = $('[data-preview]'), online = bf.online.checked;
    const msg = (from, text) => {
      const m = document.createElement('div');
      m.className = `msg ${from}`; m.textContent = text; // farm-entered text, never parsed as HTML
      body.appendChild(m); return m;
    };
    body.innerHTML = '';
    msg('out', 'Hi! What\'s fresh this week?');
    if (!online) { msg('in', 'Thanks for your message! We\'re away right now and will reply soon.'); }
    else {
      const m = msg('in', bf.greeting.value.trim() || 'Hi! Here\'s what we harvested today:');
      const chips = document.createElement('div'); chips.className = 'chips';
      stock.filter(s => s.listed && s.stock > 0).slice(0, 4).forEach(s => { const c = document.createElement('span'); c.textContent = `${s.name} ${money(s.price)}`; chips.appendChild(c); });
      m.appendChild(chips);
      const fee = Number(bf.fee.value) || 0;
      msg('in', `Delivery is ${fee ? money(fee) : 'free'}${bf.pickup.checked ? ', or pick up at the farm for free' : ''}. Just tell me what you'd like!`);
    }
    $('[data-preview-status]').textContent = online ? 'online' : 'away';
    document.querySelectorAll('[data-preview-badge], [data-bot-badge]').forEach(b => {
      b.textContent = online ? 'Online' : 'Away'; b.className = `badge ${online ? 'ok' : 'done'}`;
    });
  }
  bf.addEventListener('input', renderPreview);
  bf.querySelectorAll('textarea, input:not([type=checkbox])').forEach(i => i.addEventListener('input', () => setError(i, '')));
  bf.addEventListener('submit', e => {
    e.preventDefault();
    const fee = Number(bf.fee.value);
    let ok = setError(bf.greeting, bf.greeting.value.trim() ? '' : 'Write a short greeting.');
    ok = setError(bf.fee, bf.fee.value !== '' && fee >= 0 ? '' : 'Enter 0 or more.') && ok;
    if (!ok) return;
    Object.assign(bot, { online: bf.online.checked, pickup: bf.pickup.checked, greeting: bf.greeting.value.trim(), hours: bf.hours.value, fee, uen: bf.uen.value.trim() });
    EC.write(botKey, bot);
    toast('Chatbot settings saved');
  });

  /* ---------- Overview ---------- */
  const chatRow = ([n, p, t]) => `<div class="chat-row"><span class="av">${initials(n)}</span><div><b>${n}</b><p>${p}</p></div><small>${t}</small></div>`;
  function renderOverview() {
    const paid = orders.filter(o => ['Paid', 'Delivering', 'Completed'].includes(o.status));
    $('[data-kpi-revenue]').textContent = money(paid.reduce((sum, o) => sum + total(o), 0));
    $('[data-kpi-new]').textContent = orders.filter(o => o.status === 'New').length;
    $('[data-kpi-fulfilment]').textContent = paid.filter(o => o.status !== 'Completed').length;
    $('[data-kpi-stock]').textContent = stock.filter(s => s.listed).reduce((sum, s) => sum + s.stock, 0);
    const attention = [
      ['orders', 'Orders awaiting payment', 'Review PayNow queue', 'card', orders.filter(o => o.status === 'Awaiting payment').length],
      ['stock', 'Listed products low on stock', 'Restock farm packs', 'box', stock.filter(s => s.listed && s.stock < LOW).length],
      ['chatbot', 'Recent assistant conversations', 'Open WhatsApp replies', 'chat', CHATS.length]
    ];
    $('[data-attention]').innerHTML = attention.map(([route, label, hint, ic, count]) =>
      `<li><a href="#${route}">
        <div class="att-top">
          <span class="icon-box">${icon(ic)}</span>
          <span class="badge ${route === 'chatbot' ? 'go' : count > 0 ? 'wait' : 'ok'}">${count}</span>
        </div>
        <div class="att-copy"><b>${label}</b><span>${hint}</span></div>
      </a></li>`
    ).join('');
    $('[data-recent-orders]').innerHTML = orders.slice(0, 5).map(o =>
      `<tr><td>${o.id}</td><td>${o.date}</td><td>${esc(o.customer)}</td><td>${money(total(o))}</td><td>${badge(o.status)}</td></tr>`).join('');
    $('[data-harvest]').innerHTML = stock.filter(s => s.listed).map(s => {
      const all = s.sold + s.stock;
      return `<div class="stock-row"><div><b>${esc(s.name)}</b><span>${s.sold} / ${all} packs sold</span></div><div class="meter"><i style="width:${all ? s.sold / all * 100 : 0}%"></i></div></div>`;
    }).join('') || '<p class="cart-empty">Nothing listed yet. <a href="#stock">Add stock</a></p>';
  }
  const week = [['Mon', 32], ['Tue', 45], ['Wed', 38], ['Thu', 60], ['Fri', 72], ['Sat', 95], ['Sun', 64]];
  const bars = (rows, formatValue) => {
    const max = Math.max(1, ...rows.map(([, value]) => value));
    return rows.map(([label, value]) => `
      <div>
        <i style="height:${value / max * 100}%"><b>${formatValue(value)}</b></i>
        <span>${label}</span>
      </div>`).join('');
  };
  $('[data-bars]').innerHTML = bars(week, value => value.toLocaleString('en-SG'));
  $('[data-chats]').innerHTML = CHATS.slice(0, 3).map(chatRow).join('');
  $('[data-chats-all]').innerHTML = CHATS.map(chatRow).join('');

  /* ---------- Insights ---------- */
  function renderChannels() {
    const channels = [
      { source: 'WhatsApp', label: 'WhatsApp chatbot', color: 'lime' },
      { source: 'Portal', label: 'EverCrop portal', color: 'sage' }
    ].map(channel => {
      const matching = orders.filter(order => order.channel === channel.source);
      return { ...channel, count: matching.length, value: matching.reduce((sum, order) => sum + total(order), 0) };
    });
    const count = channels.reduce((sum, channel) => sum + channel.count, 0);
    const value = channels.reduce((sum, channel) => sum + channel.value, 0);
    const whatsappShare = count ? Math.round(channels[0].count / count * 100) : 0;
    const shares = [whatsappShare, count ? 100 - whatsappShare : 0];
    const segments = $('[data-i-channel-bar]').children;
    $('[data-i-channels]').innerHTML = channels.map((channel, index) => {
      const share = shares[index];
      segments[index].style.width = share + '%';
      return `<div class="channel-row">
        <div><span class="dot ${channel.color}"></span><b>${channel.label}</b><strong>${share}%</strong></div>
        <p><span>${channel.count} ${channel.count === 1 ? 'order' : 'orders'}</span><span>${money(channel.value)} in order value</span></p>
      </div>`;
    }).join('');
    $('[data-i-channel-total]').innerHTML = `<span>${count} total ${count === 1 ? 'order' : 'orders'}</span><strong>${money(value)} total order value</strong>`;
  }

  function renderInsights() {
    renderChannels();
    $('[data-i-aov]').textContent = money(orders.length ? orders.reduce((n, o) => n + total(o), 0) / orders.length : 0);
    const top = [...stock].map(s => ({ ...s, rev: s.sold * s.price })).sort((a, b) => b.rev - a.rev).slice(0, 4);
    const max = Math.max(...top.map(s => s.rev), 1);
    $('[data-i-top]').innerHTML = top.map(s => `<div class="stock-row"><div><b>${esc(s.name)}</b><span>${money(s.rev)} · ${s.sold} sold</span></div><div class="meter"><i style="width:${s.rev / max * 100}%"></i></div></div>`).join('');
    const by = {}; orders.forEach(o => { by[o.customer] ||= { n: 0, t: 0 }; by[o.customer].n++; by[o.customer].t += total(o); });
    $('[data-i-customers]').innerHTML = Object.entries(by).sort((a, b) => b[1].t - a[1].t).slice(0, 4)
      .map(([c, v]) => chatRow([esc(c), `${v.n} order${v.n > 1 ? 's' : ''}`, money(v.t)])).join('');
  }
  $('[data-i-weeks]').innerHTML = bars([['Week 1', 1820], ['Week 2', 2310], ['Week 3', 2580], ['Week 4', 2940]], value => 'S$' + value.toLocaleString('en-SG'));

  /* ---------- Settings ---------- */
  const profile = EC.read(profileKey, { phone: '', area: 'Kranji', about: '', notify: { neworder: true, payment: true, lowstock: true, report: false } });
  const pf = $('[data-profile]');
  pf.fname.value = user.farm || ''; pf.pname.value = user.name; pf.pemail.value = user.email;
  pf.phone.value = profile.phone; pf.area.value = profile.area; pf.about.value = profile.about;
  pf.querySelectorAll('input, textarea').forEach(i => i.addEventListener('input', () => setError(i, '')));
  pf.addEventListener('submit', e => {
    e.preventDefault();
    const farmName = pf.fname.value.trim(), name = pf.pname.value.trim(), phone = pf.phone.value.trim();
    let ok = setError(pf.fname, farmName ? '' : 'Enter your farm name.');
    ok = setError(pf.pname, name ? '' : 'Enter your name.') && ok;
    ok = setError(pf.phone, !phone || /^\+?[\d\s]{8,15}$/.test(phone) ? '' : 'Enter a valid phone number, e.g. +65 6123 4567.') && ok;
    if (!ok) return;
    Object.assign(profile, { phone, area: pf.area.value, about: pf.about.value.trim() });
    EC.write(profileKey, profile);
    const users = EC.read('ec_users', {});
    if (users[user.email]) { Object.assign(users[user.email], { name, farm: farmName }); EC.write('ec_users', users); }
    Object.assign(user, { name, farm: farmName }); fillUser(user);
    toast('Farm profile saved');
  });
  initPrefs(profile, profileKey);
  initAvatar(profile, profileKey, 'Farm logo');
  initPromotions(`ec_farm_promos_${user.email}`, () => profile.lang);

  mountBot({
    placeholder: 'Ask about sales, stock or orders…',
    quick: ['How are my sales doing?', 'How do I list produce?', 'Where can I see my orders?'],
    greeting: 'Hi! Ask me about your farm’s sales, stock or dashboard.',
    translations: {
      zh: ['你好！你可以问我有关农场销售、库存或控制面板的问题。', '我的销售表现如何？', '如何上架农产品？', '在哪里查看我的订单？'],
      ms: ['Hai! Tanya saya tentang jualan, stok atau papan pemuka ladang anda.', 'Bagaimana prestasi jualan saya?', 'Bagaimana saya menyenaraikan hasil?', 'Di manakah saya boleh melihat pesanan saya?'],
      ta: ['வணக்கம்! உங்கள் பண்ணையின் விற்பனை, இருப்பு அல்லது கட்டுப்பாட்டுப் பலகை பற்றிக் கேளுங்கள்.', 'என் விற்பனை எப்படி உள்ளது?', 'விளைபொருட்களை எப்படிப் பட்டியலிடுவது?', 'என் ஆர்டர்களை எங்கே பார்க்கலாம்?']
    },
    getLanguage: () => profile.lang,
    getContext: () => {
      const paid = orders.filter(o => ['Paid', 'Delivering', 'Completed'].includes(o.status));
      return {
        view: 'farm',
        summary: {
          orderCount: orders.length,
          paidOrderCount: paid.length,
          paidSalesSgd: Number(paid.reduce((n, o) => n + total(o), 0).toFixed(2)),
          awaitingPaymentCount: orders.filter(o => o.status === 'Awaiting payment').length,
          newOrderCount: orders.filter(o => o.status === 'New').length,
          completedOrderCount: orders.filter(o => o.status === 'Completed').length,
          listedProductCount: stock.filter(item => item.listed).length,
          availablePacks: stock.filter(item => item.listed).reduce((n, item) => n + item.stock, 0)
        }
      };
    }
  });

  renderOrders(); renderStock(); renderOverview(); renderPreview(); renderInsights(); show();
}

function initPromotions(key, getLanguage) {
  const promoForm = $('[data-promo-form]');
  const { code, discount, expiry } = promoForm.elements;
  const list = $('[data-promo-list]');
  const promoFeedback = $('[data-promo-feedback]');
  const suggest = $('[data-promo-suggest]');
  const campaignForm = $('[data-campaign-form]');
  const promoSelect = $('[data-campaign-codes]');
  const draft = $('[data-campaign-draft]');
  const campaignFeedback = $('[data-campaign-feedback]');
  const generate = $('[data-campaign-generate]');
  const singaporeDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const dateInSingapore = date => {
    const parts = Object.fromEntries(singaporeDate.formatToParts(date).map(({ type, value }) => [type, value]));
    return `${parts.year}-${parts.month.padStart(2, '0')}-${parts.day.padStart(2, '0')}`;
  };
  const today = () => dateInSingapore(new Date());
  const readCodes = () => EC.read(key, []);

  function renderPromos() {
    const codes = readCodes();
    const date = today();
    expiry.min = date;
    const active = promo => !promo.expiry || promo.expiry >= date;
    const selected = promoSelect.value;
    promoSelect.replaceChildren(new Option('No promo code', ''), ...codes.filter(active).map(promo =>
      new Option(`${promo.code} (${promo.discount}% off)`, promo.code)));
    if (codes.some(promo => promo.code === selected && active(promo))) promoSelect.value = selected;
    list.innerHTML = codes.map(promo => `<tr>
      <td><strong>${esc(promo.code)}</strong></td><td>${esc(String(promo.discount))}%</td>
      <td>${esc(promo.expiry || 'No expiry')}</td><td>${active(promo) ? 'Active' : 'Expired'}</td>
      <td><button class="btn btn-ghost btn-sm promo-delete" type="button" data-delete-code="${esc(promo.code)}" aria-label="Delete ${esc(promo.code)}">Delete</button></td>
    </tr>`).join('');
    $('[data-promo-table]').hidden = !codes.length;
  }

  promoForm.addEventListener('submit', event => {
    event.preventDefault();
    const entry = { code: code.value.trim().toUpperCase(), discount: discount.valueAsNumber, expiry: expiry.value };
    if (!/^[A-Z0-9_-]{3,20}$/.test(entry.code) || !Number.isInteger(entry.discount) ||
        entry.discount < 1 || entry.discount > 100 || (entry.expiry && entry.expiry < today())) {
      promoFeedback.textContent = 'Enter a valid code, a discount from 1 to 100%, and a current or future expiry date.';
      return;
    }
    const codes = readCodes();
    if (codes.some(promo => promo.code === entry.code)) {
      promoFeedback.textContent = 'That code already exists.';
      return;
    }
    EC.write(key, [entry, ...codes]);
    if (!readCodes().some(promo => promo.code === entry.code)) {
      promoFeedback.textContent = 'Could not save the code in this browser.';
      return;
    }
    promoForm.reset();
    renderPromos();
    promoSelect.value = entry.code;
    promoFeedback.textContent = `${entry.code} created and selected for your campaign.`;
  });

  suggest.addEventListener('click', async () => {
    if (suggest.disabled) return;
    const { goal, audience } = campaignForm.elements;
    const initialValues = [code.value, discount.value, expiry.value];
    suggest.disabled = true;
    promoFeedback.textContent = 'Generating a promo based on your campaign…';
    try {
      const { suggestion } = await requestAI({
        campaign: { goal: goal.value, audience: audience.value, suggestPromo: true }
      });
      if ([code.value, discount.value, expiry.value].some((value, index) => value !== initialValues[index])) {
        promoFeedback.textContent = 'Your edits were kept. Choose Suggest promo again to replace them.';
        return;
      }
      if (readCodes().some(promo => promo.code === suggestion.code)) {
        promoFeedback.textContent = 'That suggested code already exists. Suggest another or enter your own.';
        return;
      }
      code.value = suggestion.code;
      discount.value = suggestion.discount;
      expiry.value = dateInSingapore(new Date(Date.now() + (suggestion.validDays - 1) * 86400000));
      promoFeedback.textContent = 'Suggestion ready. Review it, then select Create code to save it.';
    } catch (error) {
      promoFeedback.textContent = error.message === 'AI chat is busy. Please try again shortly.'
        ? error.message : 'Could not suggest a promo. Try again or enter your own code.';
    } finally {
      suggest.disabled = false;
    }
  });

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-delete-code]');
    if (!button) return;
    const deleted = button.dataset.deleteCode;
    if (!confirm(`Delete ${deleted}?`)) return;
    EC.write(key, readCodes().filter(promo => promo.code !== deleted));
    renderPromos();
    promoFeedback.textContent = readCodes().some(promo => promo.code === deleted)
      ? 'Could not delete the code in this browser.' : `${deleted} deleted.`;
  });

  campaignForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (generate.disabled) return;
    const selected = promoSelect.value;
    const promo = readCodes().find(entry => entry.code === selected && (!entry.expiry || entry.expiry >= today()));
    if (selected && !promo) {
      renderPromos();
      campaignFeedback.textContent = 'That code is no longer active. Choose another code or continue without one.';
      return;
    }
    generate.disabled = true;
    draft.readOnly = true;
    campaignFeedback.textContent = 'Generating draft…';
    try {
      const { goal, audience } = campaignForm.elements;
      const message = await getAIReply([], {
        language: getLanguage(),
        campaign: { goal: goal.value, audience: audience.value, promo }
      });
      if (promo && !readCodes().some(entry => entry.code === promo.code && entry.discount === promo.discount &&
          entry.expiry === promo.expiry && (!entry.expiry || entry.expiry >= today()))) {
        campaignFeedback.textContent = 'That code changed while drafting. Generate again with an active code.';
        return;
      }
      draft.value = message;
      campaignFeedback.textContent = 'Draft ready. Review and edit it before copying.';
    } catch (error) {
      campaignFeedback.textContent = error.message === 'AI chat is busy. Please try again shortly.'
        ? error.message : 'Could not generate a draft. Try again or write your own message.';
    } finally {
      generate.disabled = false;
      draft.readOnly = false;
    }
  });

  $('[data-campaign-copy]').addEventListener('click', async () => {
    const message = draft.value.trim();
    if (!message) {
      campaignFeedback.textContent = 'Write or generate a message first.';
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
      campaignFeedback.textContent = 'Message copied.';
    } catch {
      draft.focus();
      draft.select();
      campaignFeedback.textContent = 'Message selected. Use your device’s copy command.';
    }
  });
  addEventListener('focus', renderPromos);
  addEventListener('storage', event => { if (event.key === key) renderPromos(); });
  renderPromos();
}

function shopper(user) {
  const STAGE_AT = [0, 100, 250, 450, 700]; // water needed to reach each stage
  const today = new Date().toDateString();
  const treeKey = `ec_tree_${user.email}`, ordersKey = `ec_orders_${user.email}`, profileKey = `ec_profile_${user.email}`;
  const state = EC.read(treeKey, { water: 140, lastCheckin: null, streak: 2, boxes: 0 });
  const save = () => EC.write(treeKey, state);
  const farmName = id => (FARMS.find(f => f.id === id) || {}).name || id;

  const show = initViews('home');

  /* ---------- Hamburger Side Drawer ---------- */
  const shopDrawer = $('#shop-drawer');
  const drawerToggle = $('[data-drawer-toggle]');
  const drawerClose = $('[data-drawer-close]');
  const drawerBackdrop = $('[data-drawer-backdrop]');
  function setShopDrawer(open) {
    if (!shopDrawer) return;
    shopDrawer.classList.toggle('is-open', open);
    shopDrawer.inert = !open;
    if (drawerBackdrop) drawerBackdrop.hidden = !open;
    if (drawerToggle) drawerToggle.setAttribute('aria-expanded', open);
    if (open) drawerClose?.focus({ preventScroll: true });
  }
  drawerToggle?.addEventListener('click', () => setShopDrawer(!shopDrawer?.classList.contains('is-open')));
  drawerClose?.addEventListener('click', () => { setShopDrawer(false); drawerToggle?.focus(); });
  drawerBackdrop?.addEventListener('click', () => setShopDrawer(false));
  shopDrawer?.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => setShopDrawer(false)));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && shopDrawer?.classList.contains('is-open')) {
      setShopDrawer(false);
      drawerToggle?.focus();
    }
  });

  /* ---------- My tree ---------- */
  const art = $('[data-tree-art]'), label = $('[data-tree-label]'), meter = $('[data-tree-meter]'),
        info = $('[data-tree-info]'), checkBtn = $('[data-checkin]'), harvestBtn = $('[data-harvest]');
  function renderTree() {
    const stage = STAGE_AT.filter(v => state.water >= v).length - 1;
    const next = STAGE_AT[stage + 1];
    const pctWidth = Math.min(100, state.water / STAGE_AT[4] * 100) + '%';
    drawTree(art, stage);
    label.textContent = TREE_STAGES[stage];
    meter.style.width = pctWidth;
    const homeMeter = $('[data-home-meter]');
    if (homeMeter) homeMeter.style.width = pctWidth;
    const homeRewardNote = $('[data-home-reward-note]');
    if (homeRewardNote) {
      homeRewardNote.textContent = next
        ? `${next - state.water} water to ${TREE_STAGES[stage + 1]} · ${STAGE_AT[4] - state.water} away from your free produce box.`
        : 'Tree fully grown! Open My tree to claim your free produce box.';
    }
    const stepsWrap = $('[data-tree-steps]');
    if (stepsWrap) {
      stepsWrap.innerHTML = TREE_STAGES.map((name, i) => {
        const cls = i === stage ? ' is-current' : i < stage ? ' is-done' : '';
        return `<span class="shop-tree-step${cls}">${name.replace(' tree', '')}</span>`;
      }).join('');
    }
    info.textContent = next ? `${next - state.water} water to ${TREE_STAGES[stage + 1]} · ${STAGE_AT[4] - state.water} to your produce box` : 'Fully grown! Claim your produce box.';
    document.querySelectorAll('[data-water]').forEach(el => el.textContent = state.water);
    document.querySelectorAll('[data-home-stage]').forEach(el => el.textContent = TREE_STAGES[stage]);
    document.querySelectorAll('[data-home-boxes], [data-boxes]').forEach(el => el.textContent = state.boxes);
    $('[data-streak]').textContent = state.streak;
    const done = state.lastCheckin === today;
    checkBtn.disabled = done; checkBtn.textContent = done ? 'Checked in ✓' : 'Check in +5';
    harvestBtn.hidden = !!next;
  }
  const addWater = (n, msg) => { state.water += n; save(); renderTree(); toast(msg); };

  checkBtn.addEventListener('click', () => {
    if (state.lastCheckin === today) return;
    state.lastCheckin = today; state.streak += 1;
    const bonus = state.streak % 7 === 0 ? 20 : 0;
    addWater(5 + bonus, bonus ? `+${5 + bonus} water · 7-day streak bonus!` : '+5 water · see you tomorrow');
  });
  document.querySelectorAll('[data-invite]').forEach(b => b.addEventListener('click', async () => {
    const link = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}register.html?role=shopper`;
    try { await navigator.clipboard.writeText(link); toast('Invite link copied · +50 water when they order'); }
    catch { toast('Invite: ' + link); }
  }));
  harvestBtn.addEventListener('click', () => {
    state.water = 0; state.boxes += 1; save(); renderTree();
    toast('Produce box claimed! Your next tree starts from a seed.');
  });

  /* ---------- Shop farms ---------- */
  const CATEGORIES = [
    { id: 'leafy', num: 1, label: 'Leafy Greens', sub: 'Fresh harvested kailan, bayam, chye sim & crisp greens' },
    { id: 'herbs', num: 2, label: 'Herbs & Aromatics', sub: 'Fragrant Thai basil, mint, mixed herbs & spring onions' },
    { id: 'fruits', num: 3, label: 'Fruits & Vegetables', sub: 'Vine cherry tomatoes, crisp cucumbers, okra & gourds' },
    { id: 'seasonal', num: 4, label: 'Seasonal Harvest', sub: 'Rotating microgreens, dou miao, nai bai & water spinach' },
    { id: 'bundles', num: 5, label: 'Farm Bundles', sub: 'Multi-crop packs from one local farm' }
  ];
  const PRODUCTS = [
    { id: 'kailan', name: 'Kai Lan', farm: 'kranji', unit: '300 g', price: 2.8, was: 3.9, category: 'leafy', stock: 14 },
    { id: 'chyesim', name: 'Chye Sim', farm: 'punggol', unit: '300 g', price: 2.4, was: 3.2, category: 'leafy', stock: 16 },
    { id: 'xbc', name: 'Xiao Bai Cai', farm: 'kranji', unit: '300 g', price: 2.6, was: 3.5, category: 'leafy', stock: 11 },
    { id: 'bayam', name: 'Bayam', farm: 'kranji', unit: '300 g', price: 2.5, was: 3.4, category: 'leafy', stock: 6 },
    { id: 'butterhead', name: 'Butterhead Lettuce', farm: 'lck', unit: '1 head', price: 3.0, was: 4.2, category: 'leafy', stock: 9 },
    { id: 'kale', name: 'Curly Kale', farm: 'lck', unit: '200 g', price: 4.5, was: 6.2, category: 'leafy', stock: 8 },
    { id: 'spinach', name: 'Baby Spinach', farm: 'punggol', unit: '150 g', price: 2.9, was: 3.9, category: 'leafy', stock: 12 },

    { id: 'basil', name: 'Thai Basil', farm: 'tengah', unit: '50 g', price: 2.2, was: 3.5, category: 'herbs', stock: 15 },
    { id: 'mint', name: 'Mint', farm: 'tengah', unit: '50 g', price: 2.2, was: 3.2, category: 'herbs', stock: 12 },
    { id: 'herbs', name: 'Mixed Herbs', farm: 'neotiew', unit: '50 g', price: 3.2, was: 4.5, category: 'herbs', stock: 7 },
    { id: 'springonion', name: 'Spring Onion', farm: 'kranji', unit: '100 g', price: 1.9, was: 2.6, category: 'herbs', stock: 10, shopOnly: true },

    { id: 'tomato', name: 'Cherry Tomato', farm: 'neotiew', unit: '250 g', price: 4.2, was: 5.9, category: 'fruits', stock: 12 },
    { id: 'cucumber', name: 'Japanese Cucumber', farm: 'neotiew', unit: '350 g', price: 3.1, was: 4.3, category: 'fruits', stock: 10, shopOnly: true },
    { id: 'okra', name: "Lady's Finger", farm: 'kranji', unit: '250 g', price: 2.7, was: 3.6, category: 'fruits', stock: 8, shopOnly: true },
    { id: 'bittergourd', name: 'Bitter Gourd', farm: 'lck', unit: '350 g', price: 2.9, was: 3.9, category: 'fruits', stock: 5, shopOnly: true },

    { id: 'micro', name: 'Microgreens Mix', farm: 'tengah', unit: '80 g', price: 4.8, was: 6.5, category: 'seasonal', stock: 7 },
    { id: 'naibai', name: 'Nai Bai', farm: 'lck', unit: '250 g', price: 2.7, was: 3.7, category: 'seasonal', stock: 9, shopOnly: true },
    { id: 'doumiao', name: 'Pea Shoots (Dou Miao)', farm: 'tengah', unit: '150 g', price: 3.6, was: 4.9, category: 'seasonal', stock: 4, shopOnly: true },
    { id: 'kangkong', name: 'Kang Kong', farm: 'punggol', unit: '300 g', price: 2.3, was: 3.1, category: 'seasonal', stock: 12, shopOnly: true },

    { id: 'bundle-kranji', name: 'Kranji Stir-Fry Trio', farm: 'kranji', unit: '900 g bundle', price: 7.2, was: 10.8, category: 'bundles', stock: 5, shopOnly: true, subtitle: 'Kai Lan, Bayam & Xiao Bai Cai' },
    { id: 'bundle-lck', name: 'LCK Salad Bowl Pack', farm: 'lck', unit: '450 g bundle', price: 6.8, was: 10.4, category: 'bundles', stock: 4, shopOnly: true, subtitle: 'Butterhead, Curly Kale & Nai Bai' },
    { id: 'bundle-tengah', name: 'Herb Kitchen Pack', farm: 'tengah', unit: '180 g bundle', price: 8.2, was: 13.2, category: 'bundles', stock: 5, shopOnly: true, subtitle: 'Thai Basil, Mint & Microgreens' },
    { id: 'bundle-punggol', name: 'Rooftop Greens Duo', farm: 'punggol', unit: '450 g bundle', price: 4.9, was: 7.1, category: 'bundles', stock: 6, shopOnly: true, subtitle: 'Chye Sim & Baby Spinach' },

    { id: 'oyster', name: 'Oyster Mushrooms', farm: 'harvest-box', unit: '200 g', price: 4.8, boxOnly: true, imageColumn: 0, stock: 10 },
    { id: 'eggs', name: 'Eggs', farm: 'harvest-box', unit: '6 eggs', price: 4.5, boxOnly: true, imageColumn: 1, stock: 10 },
    { id: 'barramundi', name: 'Barramundi', farm: 'harvest-box', unit: '250 g', price: 9.8, boxOnly: true, imageColumn: 2, stock: 10 }
  ];

  const shopCartKey = `ec_shop_cart_${user.email}`;
  const shopCart = EC.read(shopCartKey, {});
  for (const id of Object.keys(shopCart)) {
    const prod = PRODUCTS.find(p => p.id === id && !p.boxOnly);
    const q = Math.floor(Number(shopCart[id]));
    if (!prod || q <= 0 || prod.stock <= 0) delete shopCart[id];
    else shopCart[id] = Math.min(q, prod.stock);
  }
  const saveShopCart = () => EC.write(shopCartKey, shopCart);

  const boxCart = {};
  let boxMode = location.hash === '#harvest-box';
  let cart = boxMode ? boxCart : shopCart;
  let boxSize = 5, fillingRecipe = false;
  const webglAvailable = window.EverCropFarmShop ? window.EverCropFarmShop.isWebGLSupported() : false;
  let shopViewMode = webglAvailable ? 'stall' : 'grid';
  let shopCategoryIdx = 0;
  let shopCategory = 'all';
  let shopFarmFilter = '';
  let shopFulfilment = 'pickup';

  // Positions follow the four-column harvest-crops.webp sheet.
  const cropDetails = {
    kailan: ['greens', 0, 0], bayam: ['greens', 1, 0], xbc: ['greens', 2, 0], butterhead: ['greens', 3, 0],
    kale: ['greens', 0, 1], tomato: ['fruit', 1, 1], herbs: ['herbs', 2, 1], basil: ['herbs', 3, 1],
    mint: ['herbs', 0, 2], micro: ['greens', 1, 2], chyesim: ['greens', 2, 2], spinach: ['greens', 3, 2]
  };
  const CUSTOM_CROP_SVGS = {
    springonion: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><path d="M22 48c0-10 1-24 2-32M32 50V14M42 48c0-10-1-24-2-32" stroke="#4ca343" stroke-width="4" stroke-linecap="round"/><path d="M21 44c0 5 3 8 3 8s2-3 2-8M30 45c0 5 2 8 2 8s2-3 2-8M39 44c0 5 3 8 3 8s2-3 2-8" fill="#f7f4e8"/><path d="M20 35h24" stroke="#c59f67" stroke-width="3" stroke-linecap="round"/></svg>',
    cucumber: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><rect x="12" y="25" width="38" height="12" rx="6" transform="rotate(-18 31 31)" fill="#296e33"/><rect x="16" y="34" width="36" height="11" rx="5.5" transform="rotate(10 34 39)" fill="#3b8541"/><circle cx="48" cy="24" r="3" fill="#efc844"/></svg>',
    okra: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><path d="M18 46c8-12 16-24 28-30-3 12-10 24-22 33z" fill="#4f9540"/><path d="M26 50c9-10 17-20 25-28-2 11-9 22-20 30z" fill="#3a7d32"/></svg>',
    bittergourd: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><ellipse cx="32" cy="33" rx="19" ry="11" transform="rotate(-20 32 33)" fill="#6cb45b"/><circle cx="24" cy="31" r="2.5" fill="#8bd177"/><circle cx="33" cy="28" r="2.5" fill="#8bd177"/><circle cx="41" cy="32" r="2.5" fill="#8bd177"/></svg>',
    naibai: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><ellipse cx="22" cy="33" rx="9" ry="14" transform="rotate(-24 22 33)" fill="#2d7c38"/><ellipse cx="42" cy="33" rx="9" ry="14" transform="rotate(24 42 33)" fill="#2d7c38"/><ellipse cx="32" cy="27" rx="10" ry="14" fill="#449948"/><ellipse cx="32" cy="44" rx="8" ry="6" fill="#e6edd0"/></svg>',
    doumiao: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><path d="M22 48c2-12 6-22 10-30M34 48c0-14 4-24 10-30" stroke="#7bc956" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="28" r="5" fill="#5fb442"/><circle cx="34" cy="21" r="5" fill="#6dc44b"/><circle cx="43" cy="27" r="5" fill="#5fb442"/></svg>',
    kangkong: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><path d="M20 50c4-14 8-22 12-34M42 50c-2-12-6-22-10-32" stroke="#58a848" stroke-width="3.2" stroke-linecap="round"/><path d="M32 14l-9 17h18z" fill="#3a8a38"/><path d="M22 25l-7 14h14z" fill="#4da146"/></svg>',
    bundle: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f2ecdc"/><rect x="13" y="29" width="38" height="22" rx="4" fill="#b7834e"/><rect x="11" y="28" width="42" height="6" rx="2" fill="#8b5e34"/><circle cx="24" cy="23" r="8" fill="#3f8a3c"/><circle cx="38" cy="22" r="9" fill="#63ae45"/><circle cx="31" cy="25" r="5" fill="#d93a26"/><path d="M13 39h38" stroke="#1f4a2c" stroke-width="4"/></svg>'
  };

  const boxRecipeSection = $('[data-box-recipe-section]'), boxRecipeView = $('[data-box-recipe-view]');
  const boxPromptForm = $('[data-box-prompt-form]'), boxPrompt = $('[data-box-prompt]');
  const recipeChips = [...document.querySelectorAll('[data-recipe-idea]')];
  let activeRecipe = null;
  const basketLines = $('[data-cart-lines]');
  const basketPanel = $('#harvest-basket');
  const basketBackdrop = $('[data-cart-backdrop]');
  const basketClose = $('[data-cart-close]');
  const basketHeading = $('.cart h2');
  const basketPreview = $('[data-basket-preview]'), miniBasket = $('[data-cart-bar]'), miniBasketJump = $('[data-cart-jump]');
  const emptyBasket = $('[data-empty-basket]');
  const fulfilment = $('[data-box-fulfilment]'), recipeButton = $('[data-box-recipe]');
  const recipeStatus = $('[data-box-recipe-status]'), suggestionButton = $('[data-box-suggestion]');
  const farmFilterBar = $('[data-farm-filter-bar]'), farmFilterLabel = $('[data-farm-filter-label]');
  const farmStage = $('[data-farm-stage]'), marketPanel = $('[data-market-panel]');
  const stageTitle = $('[data-stage-title]'), stageSub = $('[data-stage-sub]');
  const stageLive = $('[data-stage-live]'), stageEmpty = $('[data-stage-empty]');
  const farmLoading = $('[data-farm-loading]');
  const viewToggleBtns = [...document.querySelectorAll('[data-shop-view]')];
  const marketGrid = $('[data-market-grid]');
  const marketPills = $('[data-market-pills]');
  const marketSearch = $('[data-market-search]');
  let farmScene = null, farmSceneFailed = false, farmSceneInitPromise = null;

  const marketFilterOptions = [{ id: 'all', label: 'All harvest' }, ...CATEGORIES];
  if (marketPills) {
    marketPills.innerHTML = marketFilterOptions.map(c =>
      `<button type="button" data-market-cat="${c.id}" aria-pressed="${c.id === shopCategory}">${esc(c.label)}</button>`
    ).join('');
    marketPills.addEventListener('click', e => {
      const btn = e.target.closest('[data-market-cat]');
      if (!btn) return;
      shopFarmFilter = '';
      shopCategory = btn.dataset.marketCat;
      const idx = CATEGORIES.findIndex(c => c.id === shopCategory);
      if (idx >= 0) shopCategoryIdx = idx;
      renderShop();
    });
  }
  marketSearch?.addEventListener('input', () => renderShop());
  viewToggleBtns.forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.shopView;
    if (next === 'stall' && (!webglAvailable || farmSceneFailed)) {
      toast('3D view requires WebGL — using Catalog Grid');
      return;
    }
    if (next === shopViewMode) return;
    shopViewMode = next;
    renderShopRoute();
  }));

  const itemCount = basket => Object.values(basket).reduce((total, qty) => total + qty, 0);
  const available = p => boxMode ? !p.shopOnly : !p.boxOnly;
  const productSource = p => p.boxOnly ? 'Harvest Box selection' : farmName(p.farm);
  const quantity = (p, maxReached) => `<div class="qty" role="group" aria-label="${esc(p.name)} quantity"><button type="button" data-dec="${p.id}" aria-label="Remove one ${esc(p.name)}">−</button><span>${cart[p.id]}</span><button type="button" data-inc="${p.id}" aria-label="Add one ${esc(p.name)}" ${maxReached ? 'disabled' : ''}>+</button></div>`;
  const cropArt = p => {
    if (p.boxOnly) return `<span class="crop-art box-extra-art" style="background-position:${p.imageColumn * 50}% 0"></span>`;
    if (cropDetails[p.id]) {
      const [, column, row] = cropDetails[p.id];
      return `<span class="crop-art" style="background-position:${column * 100 / 3}% ${row * 50}%"></span>`;
    }
    const key = p.category === 'bundles' ? 'bundle' : p.id;
    return `<span class="crop-art custom-crop-art">${CUSTOM_CROP_SVGS[key] || CUSTOM_CROP_SVGS.bundle}</span>`;
  };
  const recipeOrder = ['kailan', 'oyster', 'eggs', 'barramundi', 'basil', 'tomato', 'xbc', 'spinach'];
  let lastRecommendationKey, recommendedProduct;
  const pairing = () => {
    const priorities = boxCart.barramundi ? ['basil', 'kailan'] : (boxCart.eggs ? ['oyster', 'spinach'] : ['eggs', 'oyster']);
    return PRODUCTS.find(p => p.id === [...priorities, ...recipeOrder].find(id => !boxCart[id]));
  };
  async function requestRecipe(remaining, prompt = '') {
    const cleanPrompt = typeof prompt === 'string' ? prompt.trim().slice(0, 160) : '';
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          harvestRecipe: {
            remaining,
            selected: Object.keys(boxCart),
            ...(cleanPrompt ? { prompt: cleanPrompt } : {})
          }
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return null;
      const { recipe } = await response.json();
      const validIds = Array.isArray(recipe?.ids)
        && recipe.ids.every(id => PRODUCTS.some(p => p.id === id && !p.shopOnly));
      const lengthOk = cleanPrompt ? recipe.ids.length <= remaining : recipe.ids.length === remaining;
      if (typeof recipe?.name === 'string' && validIds && lengthOk) return recipe;
    } catch { /* The built-in pairing is available offline. */ }
    return null;
  }

  const RECIPE_MATCH_RULES = [
    { id: 'barramundi', exact: ['barramundi', 'seabass', 'sea bass', 'fish fillet', 'fish'], dish: ['steamed fish', 'pan seared', 'grilled fish', 'baked fish', 'fish soup', 'asam', 'ikan', 'seafood', 'poke'], broad: ['high protein', 'healthy dinner', 'lemon butter'] },
    { id: 'eggs', exact: ['egg', 'eggs'], dish: ['omelet', 'omelette', 'scrambled', 'frittata', 'quiche', 'shakshuka', 'carbonara', 'steamed egg', 'poached', 'soft boiled', 'fried egg', 'brunch', 'breakfast', 'steamboat', 'hotpot', 'hot pot', 'trio egg'], broad: ['fried rice', 'congee', 'porridge', 'ramen', 'pancake'] },
    { id: 'tomato', exact: ['tomato', 'tomatoes', 'cherry tomato'], dish: ['shakshuka', 'caprese', 'bruschetta', 'marinara', 'bolognese', 'salsa', 'salad', 'salad bowl'], broad: ['pasta', 'spaghetti', 'pizza', 'sandwich', 'toast', 'brunch', 'mediterranean'] },
    { id: 'oyster', exact: ['mushroom', 'mushrooms', 'oyster mushroom'], dish: ['stir fry', 'stir-fry', 'omelet', 'omelette', 'steamboat', 'hotpot', 'hot pot', 'ramen', 'risotto', 'tofu', 'vegan', 'vegetarian'], broad: ['garlic butter', 'pasta', 'fried rice', 'soup', 'udon'] },
    { id: 'kailan', exact: ['kailan', 'kai lan', 'gai lan', 'chinese broccoli'], dish: ['garlic greens', 'greens', 'oyster sauce', 'stir fry', 'stir-fry', 'zi char', 'hor fun', 'leafy', 'veggies', 'vegetables'], broad: ['noodle', 'wonton', 'fried rice', 'roast', 'asian'] },
    { id: 'xbc', exact: ['xiao bai cai', 'bok choy', 'pak choi', 'bai cai'], dish: ['garlic greens', 'stir fry', 'stir-fry', 'steamboat', 'hotpot', 'hot pot', 'braised', 'veggies', 'vegetables'], broad: ['greens', 'leafy', 'ramen', 'udon', 'miso', 'tofu', 'dumpling', 'noodle'] },
    { id: 'chyesim', exact: ['chye sim', 'choy sum', 'caisim'], dish: ['steamboat', 'hotpot', 'hot pot', 'noodle soup', 'ban mian', 'wanton'], broad: ['greens', 'leafy', 'veggies', 'vegetables', 'soup', 'broth', 'congee', 'porridge', 'yong tau foo'] },
    { id: 'bayam', exact: ['bayam', 'amaranth', 'chinese spinach'], dish: ['trio egg', 'three egg', 'ikan bilis', 'anchovy', 'porridge', 'congee', 'steamboat', 'hotpot', 'hot pot'], broad: ['greens', 'leafy', 'soup', 'broth'] },
    { id: 'butterhead', exact: ['butterhead', 'lettuce'], dish: ['salad', 'salad bowl', 'lettuce wrap', 'wrap', 'sandwich', 'burger', 'caesar', 'poke', 'blt', 'taco'], broad: ['bowl', 'brunch', 'mediterranean'] },
    { id: 'kale', exact: ['kale', 'curly kale'], dish: ['salad', 'salad bowl', 'omelet', 'omelette', 'smoothie', 'grain bowl', 'harvest bowl', 'minestrone', 'keto', 'superfood'], broad: ['soup', 'juice', 'healthy'] },
    { id: 'spinach', exact: ['spinach', 'baby spinach', 'palak', 'saag'], dish: ['salad', 'salad bowl', 'frittata', 'quiche', 'palak', 'saag', 'lasagna', 'alfredo', 'smoothie'], broad: ['leafy', 'curry', 'risotto', 'pasta', 'soup', 'toast', 'brunch'] },
    { id: 'basil', exact: ['basil', 'thai basil', 'sweet basil', 'pesto'], dish: ['pad krapow', 'pad kra pao', 'thai', 'green curry', 'red curry', 'margherita', 'caprese', 'pho', 'three cup', 'san bei', 'laksa'], broad: ['pasta', 'spaghetti', 'pizza', 'curry', 'herb', 'herbs'] },
    { id: 'mint', exact: ['mint', 'peppermint', 'spearmint'], dish: ['mojito', 'mint tea', 'mocktail', 'lemonade', 'larb', 'summer roll', 'rice paper', 'vietnamese', 'raita', 'chutney', 'pho'], broad: ['tea', 'drink', 'smoothie', 'lamb', 'herb', 'herbs'] },
    { id: 'herbs', exact: ['mixed herbs', 'herb', 'herbs', 'thyme', 'rosemary', 'parsley', 'oregano'], dish: ['garlic butter', 'pan seared', 'roast', 'roasted', 'baked', 'grilled', 'seasoning'], broad: ['mediterranean', 'soup', 'stew', 'risotto', 'pasta'] },
    { id: 'micro', exact: ['microgreen', 'microgreens', 'sprout', 'sprouts'], dish: ['salad', 'salad bowl', 'avocado toast', 'poke', 'grain bowl', 'eggs benedict', 'garnish'], broad: ['toast', 'brunch', 'healthy'] }
  ];

  function hasRecipeKeyword(text, term) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s-]+/g, '[\\s-]+');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:s|es)?(?=$|[^a-z0-9])`, 'i').test(text);
  }

  function matchRecipeIngredients(prompt) {
    const scored = RECIPE_MATCH_RULES.map(rule => {
      let score = 0;
      if (rule.exact.some(t => hasRecipeKeyword(prompt, t))) score += 10;
      if (rule.dish.some(t => hasRecipeKeyword(prompt, t))) score += 6;
      if (rule.broad.some(t => hasRecipeKeyword(prompt, t))) score += 3;
      return { id: rule.id, score };
    }).filter(entry => entry.score > 0);
    if (!scored.length) return [];
    const maxScore = Math.max(...scored.map(s => s.score));
    const cutoff = maxScore >= 10 ? 6 : maxScore >= 6 ? 5 : 3;
    return scored
      .filter(entry => entry.score >= cutoff)
      .sort((a, b) => b.score - a.score)
      .map(entry => entry.id);
  }

  function setRecipeStatus(message = '', tone = '') {
    recipeStatus.textContent = message;
    recipeStatus.classList.toggle('is-added', tone === 'added');
    recipeStatus.classList.toggle('is-miss', tone === 'miss');
  }

  function buildRecipePlan(prompt, recipeIds, suggestion = null) {
    const cleanIds = [...new Set(recipeIds)].filter(id => PRODUCTS.some(p => p.id === id && !p.shopOnly));
    const items = cleanIds.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
    if (!items.length) return null;

    if (suggestion?.steps?.length) {
      return {
        title: suggestion.name || 'AI Harvest Recipe',
        subtitle: suggestion.note || 'Tailored from the ingredients matched in your Harvest Box.',
        prepTime: suggestion.prepTime || '15–20 mins',
        servings: suggestion.servings || '2 servings',
        ids: cleanIds,
        pantry: Array.isArray(suggestion.pantry) ? suggestion.pantry : [],
        steps: suggestion.steps,
        source: suggestion.source === 'groq' ? 'groq' : 'local'
      };
    }

    const q = (prompt || '').toLowerCase();
    const has = id => cleanIds.includes(id);
    const joinNames = list => {
      const names = list.map(p => p.name);
      if (names.length <= 1) return names[0] || '';
      if (names.length === 2) return `${names[0]} & ${names[1]}`;
      return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
    };

    const leafies = items.filter(p => cropDetails[p.id]?.[0] === 'greens');
    const herbsList = items.filter(p => cropDetails[p.id]?.[0] === 'herbs');
    const others = items.filter(p => !['eggs', 'barramundi'].includes(p.id));

    if (has('barramundi') && (hasRecipeKeyword(q, 'steamed') || hasRecipeKeyword(q, 'fish') || hasRecipeKeyword(q, 'greens'))) {
      const sideText = others.length ? joinNames(others) : 'Ginger & Soy Aromatics';
      const prepVeg = others.length ? `Trim and rinse ${joinNames(others)} until crisp, cutting thicker stems to even lengths.` : 'Julienne fresh ginger and thinly slice spring aromatics for steaming.';
      const cookVeg = others.length ? `Blanch ${joinNames(others)} for 60–90 seconds, drain thoroughly, and toss in warm garlic oil.` : 'Drizzle piping-hot aromatic oil over the finished fillet just before serving.';
      return {
        title: `Steamed Barramundi with ${sideText}`,
        subtitle: 'Matched 1:1 with the fish and greens auto-added to your Harvest Box.',
        prepTime: '18 mins',
        servings: '2 servings',
        ids: cleanIds,
        pantry: ['2 cloves garlic, minced', '3 slices fresh ginger', '1.5 tbsp light soy sauce', '1 tsp sesame oil'],
        steps: [
          prepVeg,
          'Pat the Barramundi fillet dry, top with ginger slices, and steam over high heat for 8–9 minutes until opaque and flaky.',
          cookVeg,
          `Plate the steamed Barramundi alongside ${others.length ? joinNames(others) : 'warm rice'} and spoon the soy-garlic jus over top.`
        ],
        source: 'local'
      };
    }

    if (has('tomato') && has('eggs') && !hasRecipeKeyword(q, 'pasta') && !hasRecipeKeyword(q, 'salad') && !hasRecipeKeyword(q, 'omelet')) {
      const extras = items.filter(p => !['tomato', 'eggs'].includes(p.id));
      const extraStep = extras.length ? `Fold in ${joinNames(extras)} just before turning off the heat so everything stays tender and vibrant.` : 'Scatter chopped kitchen scallions over top if desired and serve hot over jasmine rice.';
      return {
        title: extras.length ? `Wok Cherry Tomato, Egg & ${joinNames(extras)}` : 'Wok-Style Cherry Tomato & Scrambled Eggs',
        subtitle: 'Matched 1:1 with the farm tomatoes and eggs added to your Harvest Box.',
        prepTime: '12 mins',
        servings: '2 servings',
        ids: cleanIds,
        pantry: ['2 tbsp cooking oil', '1 tbsp tomato sauce or light soy sauce', '1/2 tsp sugar', 'Pinch of salt & white pepper'],
        steps: [
          'Whisk the Eggs in a bowl with a pinch of salt and white pepper until pale yellow; halve the Cherry Tomatoes.',
          'Heat 1 tbsp oil over medium-high heat, softly scramble the Eggs until 80% set, then lift out to a clean plate.',
          'Sauté Cherry Tomatoes in the remaining oil for 2 minutes until juicy and lightly blistered, seasoning with sauce and sugar.',
          `Return the silky Eggs to the wok and gently fold together with the tomatoes. ${extraStep}`
        ],
        source: 'local'
      };
    }

    if (has('eggs') && (hasRecipeKeyword(q, 'omelet') || hasRecipeKeyword(q, 'omelette') || hasRecipeKeyword(q, 'frittata'))) {
      const fillings = others.length ? joinNames(others) : 'Farm Herbs';
      return {
        title: `Farmhouse ${fillings} Omelet`,
        subtitle: 'Matched directly to the omelet ingredients in your Harvest Box.',
        prepTime: '12 mins',
        servings: '2 servings',
        ids: cleanIds,
        pantry: ['1 tbsp olive oil or butter', '1 clove garlic, minced', 'Salt & cracked black pepper'],
        steps: [
          `Wash and chop ${fillings} into bite-size pieces; beat the Eggs with a pinch of salt and black pepper.`,
          `Sauté garlic and ${fillings} in an oiled skillet over medium heat for 3–4 minutes until tender and fragrant.`,
          'Pour the whisked Eggs evenly over the warm fillings, gently tilting the pan to let raw egg settle underneath.',
          'Once edges set and the center stays creamy, fold in half and serve straight from the skillet.'
        ],
        source: 'local'
      };
    }

    if (hasRecipeKeyword(q, 'pasta') || hasRecipeKeyword(q, 'spaghetti') || hasRecipeKeyword(q, 'pesto')) {
      return {
        title: `${joinNames(items)} Homemade Pasta`,
        subtitle: 'Matched directly to the fresh herbs, produce, and toppers in your Harvest Box.',
        prepTime: '20 mins',
        servings: '2 servings',
        ids: cleanIds,
        pantry: ['180 g dried spaghetti or linguine', '2 tbsp extra-virgin olive oil', '2 cloves garlic, thinly sliced', 'Pinch of salt & chilli flakes'],
        steps: [
          'Boil pasta in salted water until al dente, scooping aside 1/2 cup of starchy pasta water before draining.',
          `Prep your box harvest: rinse and trim ${joinNames(items)}${has('tomato') ? ', halving Cherry Tomatoes for quick bursting' : ''}.`,
          `Warm olive oil and sliced garlic gently, then toss in ${others.length ? joinNames(others) : joinNames(items)} until fragrant and lightly glazed.`,
          `Add drained pasta plus a splash of pasta water, fold together until emulsified${has('eggs') ? ', stirring beaten Egg gently off heat for richness' : ''}, and serve warm.`
        ],
        source: 'local'
      };
    }

    if (hasRecipeKeyword(q, 'salad') || hasRecipeKeyword(q, 'bowl')) {
      return {
        title: `Crisp ${items[0]?.name || 'Harvest'} Garden Salad Bowl`,
        subtitle: 'Matched directly to every salad green and topping in your Harvest Box.',
        prepTime: '10 mins',
        servings: '2 servings',
        ids: cleanIds,
        pantry: ['2 tbsp extra-virgin olive oil', '1 tbsp lemon juice or balsamic glaze', 'Salt & cracked black pepper'],
        steps: [
          `Rinse ${joinNames(items)} in chilled water and pat or spin thoroughly dry so dressing clings cleanly.`,
          'Whisk olive oil, lemon juice, salt, and black pepper in a mixing bowl into a bright vinaigrette.',
          `${has('eggs') || has('barramundi') ? `Pan-sear or boil ${has('barramundi') ? 'Barramundi' : 'Eggs'} quickly for protein, while tossing greens with dressing.` : `Toss all greens${has('tomato') ? ' and halved Cherry Tomatoes' : ''} lightly in the dressing.`}`,
          `Transfer into wide bowls${has('micro') ? ' and crown with Microgreens Mix' : ''} just before serving.`
        ],
        source: 'local'
      };
    }

    if (hasRecipeKeyword(q, 'steamboat') || hasRecipeKeyword(q, 'hotpot') || hasRecipeKeyword(q, 'hot pot') || hasRecipeKeyword(q, 'soup')) {
      const veggies = items.filter(p => !['eggs', 'barramundi'].includes(p.id));
      return {
        title: `Warm ${veggies[0]?.name || 'Farm'} Hotpot & Broth`,
        subtitle: 'Matched directly to all produce and proteins in your Harvest Box.',
        prepTime: '20 mins',
        servings: '2–3 servings',
        ids: cleanIds,
        pantry: ['1 L chicken or vegetable stock', '2 cloves smashed garlic', '1 tbsp light soy sauce', '1 tsp sesame oil'],
        steps: [
          'Bring stock, smashed garlic, and soy sauce to a rolling simmer in a shallow pot or wok.',
          `Wash and arrange ${joinNames(items)} cleanly on serving platters.`,
          `${has('oyster') ? 'Add Oyster Mushrooms first to enrich the broth with umami for 3 minutes. ' : ''}${has('barramundi') ? 'Poach sliced Barramundi gently for 3–4 minutes until tender. ' : ''}`,
          `Swirl in ${leafies.length ? joinNames(leafies) : joinNames(veggies)}${has('eggs') ? ' and crack Eggs right into the simmering pot' : ''}; drizzle sesame oil to finish.`
        ],
        source: 'local'
      };
    }

    const stepCookProtein = has('barramundi') ? 'Sear or steam the Barramundi cleanly for 6–8 minutes and set aside warm. '
      : has('eggs') ? 'Whisk the Eggs with a pinch of salt and soft-scramble first before lifting aside. ' : '';
    const aromaticList = [...herbsList, ...(has('oyster') ? [PRODUCTS.find(p => p.id === 'oyster')] : [])].filter(Boolean);
    const greensAndRest = items.filter(p => !['barramundi', 'eggs', 'oyster'].includes(p.id) && cropDetails[p.id]?.[0] !== 'herbs');
    return {
      title: suggestion?.name || (items.length <= 2 ? `Garlic ${joinNames(items)} Stir-Fry` : `${items[0].name} & ${items[1].name} Farm Table`),
      subtitle: 'Matched 1:1 with the farm produce currently paired in your Harvest Box.',
      prepTime: '15 mins',
      servings: '2 servings',
      ids: cleanIds,
      pantry: ['2 cloves garlic, minced', '1 tbsp cooking oil', '1 tbsp oyster sauce or light soy sauce', '2 tbsp water'],
      steps: [
        `Rinse and trim ${joinNames(items)} cleanly so stems, leaves, and aromatics cook evenly.`,
        `${stepCookProtein}Warm cooking oil and minced garlic in a wide pan over high heat until fragrant.`,
        `${greensAndRest.length ? `Toss in ${joinNames(greensAndRest)}` : `Add ${joinNames(items)}`}${aromaticList.length && greensAndRest.length ? ` alongside ${joinNames(aromaticList)}` : ''} with a splash of water and stir-fry for 2–3 minutes.`,
        `Glaze with oyster or soy sauce${has('eggs') || has('barramundi') ? `, reunite with your ${has('barramundi') ? 'Barramundi' : 'Eggs'},` : ''} and serve immediately.`
      ],
      source: 'local'
    };
  }

  function renderBoxRecipeView() {
    if (!boxRecipeView || !activeRecipe) return;
    const plan = activeRecipe;
    const items = plan.ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
    const inCount = items.filter(p => boxCart[p.id] > 0).length;
    const full = itemCount(boxCart) >= boxSize;
    boxRecipeView.innerHTML = `
      <div class="ai-recipe-head">
        <div class="ai-recipe-title-wrap">
          <div class="ai-recipe-pills">
            <span class="ai-recipe-badge">${icon(plan.source === 'groq' ? 'bot' : 'bolt')} ${plan.source === 'groq' ? 'Groq AI recipe' : 'AI matched recipe'}</span>
            <span class="ai-recipe-meta">${esc(plan.prepTime)}</span>
            <span class="ai-recipe-meta">${esc(plan.servings)}</span>
          </div>
          <h2 id="ai-recipe-title">${esc(plan.title)}</h2>
          <p class="ai-recipe-sub">${esc(plan.subtitle)}</p>
        </div>
      </div>
      <div class="ai-recipe-body">
        <div class="ai-recipe-box">
          <div class="ai-recipe-section-head">
            <h3>Matched box ingredients</h3>
            <span class="ai-recipe-count">${inCount}/${items.length} in basket</span>
          </div>
          <ul class="ai-recipe-ing-list">
            ${items.map(p => {
              const inBox = (boxCart[p.id] || 0) > 0;
              return `<li class="ai-recipe-ing${inBox ? ' is-in' : ''}">
                <span class="ai-recipe-thumb" aria-hidden="true">${cropArt(p)}</span>
                <div class="ai-recipe-ing-info">
                  <b>${esc(p.name)}</b>
                  <span>${esc(productSource(p))} · ${esc(p.unit)} · ${money(p.price)}</span>
                </div>
                ${inBox
                  ? `<span class="ai-recipe-pill-in">In box (${boxCart[p.id]})</span>`
                  : `<button type="button" class="btn btn-outline btn-sm" data-pick="${p.id}" ${full ? 'aria-disabled="true"' : ''}>+ Re-add</button>`}
              </li>`;
            }).join('')}
          </ul>
          ${plan.pantry.length ? `<div class="ai-recipe-pantry">
            <span class="ai-recipe-pantry-label">Basic kitchen staples</span>
            <ul class="ai-recipe-pantry-tags">${plan.pantry.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>` : ''}
        </div>
        <div class="ai-recipe-method">
          <div class="ai-recipe-section-head">
            <h3>Cooking steps</h3>
            <span class="ai-recipe-meta">${plan.steps.length} steps</span>
          </div>
          <ol class="ai-recipe-steps">${plan.steps.map(step => `<li><span>${esc(step)}</span></li>`).join('')}</ol>
        </div>
      </div>`;
  }

  function showSuggestion(product) {
    suggestionButton.hidden = !product;
    if (!product) return;
    suggestionButton.dataset.pick = product.id;
    suggestionButton.textContent = `Add ${product.name} to complete your box`;
  }

  function finalPick() {
    const key = Object.keys(boxCart).sort().join(',');
    if (lastRecommendationKey !== key) {
      lastRecommendationKey = key;
      recommendedProduct = null;
      requestRecipe(1).then(recipe => {
        if (!recipe || lastRecommendationKey !== key
          || Object.keys(boxCart).sort().join(',') !== key) return;
        recommendedProduct = PRODUCTS.find(p => p.id === recipe.ids[0]);
        if (boxMode && itemCount(boxCart) === boxSize - 1) showSuggestion(recommendedProduct);
      });
    }
    return recommendedProduct || pairing();
  }

  function getFilteredShopList(forStall = false) {
    if (forStall) {
      if (shopFarmFilter) return PRODUCTS.filter(p => available(p) && p.farm === shopFarmFilter);
      const cat = CATEGORIES[shopCategoryIdx] || CATEGORIES[0];
      return PRODUCTS.filter(p => available(p) && p.category === cat.id);
    }
    const q = marketSearch ? marketSearch.value.trim().toLowerCase() : '';
    return PRODUCTS.filter(p => available(p)
      && (!shopFarmFilter || p.farm === shopFarmFilter)
      && (shopFarmFilter || shopCategory === 'all' || p.category === shopCategory)
      && (!q || p.name.toLowerCase().includes(q) || productSource(p).toLowerCase().includes(q)));
  }

  function renderFarmFilterBar() {
    if (!farmFilterBar) return;
    farmFilterBar.hidden = boxMode || !shopFarmFilter;
    if (!boxMode && shopFarmFilter && farmFilterLabel) {
      farmFilterLabel.textContent = `Showing produce from ${farmName(shopFarmFilter)}`;
    }
  }

  function fallbackToGrid(msg) {
    farmSceneFailed = true;
    if (farmLoading) farmLoading.hidden = true;
    shopViewMode = 'grid';
    if (msg) toast(msg);
    renderShopRoute();
  }

  async function ensureFarmScene(direction = 0) {
    if (boxMode || shopViewMode !== 'stall' || farmSceneFailed) return;
    if (document.body.hidden) {
      requestAnimationFrame(() => ensureFarmScene(direction));
      return;
    }
    if ($('[data-view="shop"]').hidden) return;
    if (!webglAvailable || !window.EverCropFarmShop) {
      fallbackToGrid();
      return;
    }
    if (!farmScene && !farmSceneInitPromise) {
      if (farmLoading) farmLoading.hidden = false;
      farmScene = window.EverCropFarmShop.createScene({
        canvas: $('[data-farm-canvas]'),
        viewportEl: $('[data-farm-viewport]'),
        tagsContainer: $('[data-crate-tags]'),
        inspectorEl: $('[data-farm-inspector]'),
        getProductArt: p => cropArt(p),
        onPick: (id, source) => {
          if (source === 'decrement') {
            adjustCartItem(id, -1, false);
            return false;
          }
          return adjustCartItem(id, 1, false);
        },
        onFallbackNeeded: msg => fallbackToGrid(msg)
      });
      farmSceneInitPromise = farmScene.init().then(() => {
        if (farmLoading) farmLoading.hidden = true;
        syncFarmScene(0);
      }).catch(() => {
        farmScene = null;
        fallbackToGrid();
      });
    } else if (farmSceneInitPromise) {
      await farmSceneInitPromise;
      syncFarmScene(direction);
    }
  }

  function syncFarmScene(direction = 0) {
    if (!farmScene || boxMode || shopViewMode !== 'stall') return;
    const list = getFilteredShopList(true);
    const cat = CATEGORIES[shopCategoryIdx] || CATEGORIES[0];
    const title = shopFarmFilter ? farmName(shopFarmFilter) : cat.label;
    const sub = shopFarmFilter ? `${list.length} fresh item${list.length === 1 ? '' : 's'} harvested this week` : cat.sub;
    if (stageTitle) stageTitle.textContent = title;
    if (stageSub) stageSub.textContent = sub;
    if (stageEmpty) {
      const p = stageEmpty.querySelector('[data-stage-empty-text]');
      const b = stageEmpty.querySelector('[data-stage-clear]');
      if (p) p.textContent = 'No produce is currently available in this section.';
      if (b) b.hidden = !shopFarmFilter;
      stageEmpty.hidden = list.length > 0;
    }
    farmScene.setViewData({
      products: list,
      allProducts: PRODUCTS.filter(p => !p.boxOnly),
      cart: shopCart,
      getFarmName: farmName,
      categoryTitle: title,
      categorySub: sub,
      direction
    });
  }

  function adjustCartItem(id, delta, triggerDomFly) {
    const prod = PRODUCTS.find(p => p.id === id);
    if (!prod) return false;
    if (boxMode) {
      if (delta > 0 && itemCount(cart) >= boxSize) return false;
      cart[id] = Math.max(0, (cart[id] || 0) + delta);
      if (!cart[id]) delete cart[id];
      renderShop();
      renderCart();
      return true;
    }
    const current = cart[id] || 0;
    const next = current + delta;
    if (delta > 0 && next > prod.stock) {
      toast(prod.stock <= 0 ? `${prod.name} is currently sold out` : `Only ${prod.stock} packs available from farm today`);
      if (stageLive) stageLive.textContent = `Maximum available stock of ${prod.stock} reached for ${prod.name}.`;
      return false;
    }
    cart[id] = Math.max(0, next);
    if (!cart[id]) delete cart[id];
    saveShopCart();
    renderShop(false);
    renderCart();
    farmScene?.updateCartState(shopCart, PRODUCTS.filter(p => !p.boxOnly));
    if (delta > 0 && stageLive) {
      stageLive.textContent = `Added ${prod.name} to Harvest Basket. Total ${itemCount(shopCart)} items.`;
    }
    return true;
  }

  function renderShop(sync3D = true, direction = 0) {
    renderFarmFilterBar();

    if (boxMode) {
      if (boxRecipeSection) boxRecipeSection.hidden = !activeRecipe;
      if (activeRecipe) renderBoxRecipeView();
      return;
    }

    if (shopViewMode === 'stall' && sync3D) {
      if (!farmScene) ensureFarmScene(direction);
      else syncFarmScene(direction);
    }

    const list = getFilteredShopList(false);
    marketPills?.querySelectorAll('[data-market-cat]').forEach(btn => {
      btn.setAttribute('aria-pressed', !shopFarmFilter && btn.dataset.marketCat === shopCategory);
    });
    $('[data-market-empty]').hidden = list.length > 0;
    marketGrid.innerHTML = list.map(p => {
      const count = shopCart[p.id] || 0;
      const full = count >= p.stock;
      const pct = p.was && p.was > p.price ? Math.round((p.was - p.price) / p.was * 100) : 0;
      const left = Math.max(0, p.stock - count);
      const action = count > 0
        ? quantity(p, full)
        : `<button type="button" class="btn btn-primary btn-sm" data-pick="${p.id}" aria-label="Add ${esc(p.name)} to basket" aria-disabled="${full}">${p.stock ? 'Add to basket' : 'Sold out'}</button>`;
      return `<article class="card market-card">
        <span class="market-art" aria-hidden="true">${cropArt(p)}</span>
        <h3>${esc(p.name)}</h3>
        <small>${esc(productSource(p))} · ${esc(p.unit)}</small>
        <div class="market-price-row">
          <strong>${money(p.price)}</strong>
          ${p.was ? `<s>${money(p.was)}</s>` : ''}
          ${pct ? `<span class="harvest-save">-${pct}%</span>` : ''}
        </div>
        <small>${left} pack${left === 1 ? '' : 's'} left today</small>
        ${action}
      </article>`;
    }).join('');
  }

  function renderCart() {
    const lines = PRODUCTS.filter(p => cart[p.id]);
    const count = itemCount(cart);
    const full = boxMode && count === boxSize;
    const subtotal = lines.reduce((n, p) => n + cart[p.id] * p.price, 0);
    const farms = new Set(lines.map(p => p.farm)).size;
    const fee = !boxMode && shopFulfilment === 'delivery' && farms > 0 ? farms * 4 : 0;
    const total = subtotal + fee;
    const saved = lines.reduce((n, p) => n + cart[p.id] * ((p.was ?? p.price) - p.price), 0);

    $('[data-cart-count]').textContent = boxMode ? `${count}/${boxSize} items` : `${count} item${count === 1 ? '' : 's'}`;
    basketLines.innerHTML = lines.length
      ? lines.map(p => {
        const maxed = boxMode ? full : cart[p.id] >= p.stock;
        const unitLabel = boxMode ? productSource(p) : `${productSource(p)} · ${money(p.price)} / ${p.unit}`;
        if (boxMode) {
          return `<div class="basket-item"><div class="cart-line"><div>${esc(p.name)}<span>${esc(unitLabel)}</span></div><b>${money(cart[p.id] * p.price)}</b></div>${quantity(p, maxed)}</div>`;
        }
        return `<div class="basket-item basket-row">
          <span class="cart-thumb" aria-hidden="true">${cropArt(p)}</span>
          <div class="cart-meta"><b>${esc(p.name)}</b><span>${esc(unitLabel)}</span></div>
          ${quantity(p, maxed)}
          <b class="cart-price">${money(cart[p.id] * p.price)}</b>
        </div>`;
      }).join('')
      : `<p class="cart-empty">${boxMode ? 'Your Harvest Box is empty. Type what you want to cook and click AI match & add.' : 'Your harvest basket is empty. Add fresh produce from any local farm.'}</p>`;

    if (!boxMode) {
      $('[data-cart-subtotal]').textContent = money(subtotal);
      $('[data-cart-fee]').textContent = fee ? `${money(fee)} (${farms} farm${farms > 1 ? 's' : ''})` : 'S$0.00 (Free pickup)';
    }
    $('[data-cart-total]').textContent = money(total);
    $('[data-cart-saved]').textContent = money(saved);
    $('[data-cart-note]').textContent = boxMode ? 'Completed boxes earn +30 water toward your tree.'
      : farms > 1 ? `Goes to ${farms} farms as separate orders · +${farms * 30} water`
        : 'PayNow checkout · +30 water per farm order';
    $('[data-checkout]').disabled = boxMode ? !full || !fulfilment.value : !lines.length;
    emptyBasket.hidden = !lines.length;
    miniBasket.hidden = false;
    $('[data-cart-bar-text]').textContent = boxMode ? `${count}/${boxSize} · ${money(total)}` : `${count} item${count === 1 ? '' : 's'} · ${money(total)}`;
    const navBasketBtn = $('[data-nav-basket]');
    const navBasketCount = $('[data-nav-basket-count]');
    if (navBasketCount) navBasketCount.textContent = count;
    if (navBasketBtn) navBasketBtn.classList.toggle('has-items', count > 0);
    if (!boxMode) return;
    const preview = lines.flatMap(p => Array(Math.min(cart[p.id], boxSize)).fill(p)).slice(0, boxSize);
    basketPreview.innerHTML = preview.map(cropArt).join('');
    const progress = $('[data-box-progress]');
    progress.max = boxSize;
    progress.value = count;
    const remaining = boxSize - count;
    const suggestion = remaining === 1 ? finalPick() : null;
    $('[data-box-progress-note]').textContent = full ? 'Box complete. Free HDB group-buy drop-off unlocked.'
      : `Add ${remaining} more ${remaining === 1 ? 'item' : 'items'} to unlock free HDB group-buy drop-off.`;
    showSuggestion(suggestion);
    fulfilment.disabled = !full;
    recipeButton.disabled = full || fillingRecipe;
    recipeChips.forEach(chip => { chip.disabled = full || fillingRecipe; });
  }

  const isMobileDrawerMode = () => matchMedia('(max-width: 1120px)').matches;
  function setBasketDrawer(open) {
    if (!isMobileDrawerMode()) open = false;
    basketPanel.classList.toggle('is-open', open);
    basketBackdrop.hidden = !open;
    if (miniBasketJump) miniBasketJump.setAttribute('aria-expanded', open);
    if (open) basketHeading.focus({ preventScroll: true });
  }
  miniBasketJump.addEventListener('click', () => {
    if (isMobileDrawerMode()) setBasketDrawer(!basketPanel.classList.contains('is-open'));
    else basketHeading.focus();
  });
  basketClose?.addEventListener('click', () => { setBasketDrawer(false); miniBasketJump?.focus(); });
  basketBackdrop?.addEventListener('click', () => setBasketDrawer(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && basketPanel.classList.contains('is-open')) {
      setBasketDrawer(false);
      miniBasketJump?.focus();
    }
  });
  addEventListener('resize', () => { if (!isMobileDrawerMode()) setBasketDrawer(false); });
  $('[data-nav-basket]')?.addEventListener('click', () => {
    if ($('[data-view="shop"]').hidden) {
      location.hash = '#shop';
      requestAnimationFrame(() => {
        if (isMobileDrawerMode()) setBasketDrawer(true);
        else basketHeading.focus();
      });
    } else if (isMobileDrawerMode()) {
      setBasketDrawer(!basketPanel.classList.contains('is-open'));
    } else {
      basketHeading.focus();
    }
  });

  emptyBasket.addEventListener('click', () => {
    Object.keys(cart).forEach(id => delete cart[id]);
    if (boxMode) {
      activeRecipe = null;
      setRecipeStatus('');
    } else {
      saveShopCart();
      farmScene?.updateCartState(shopCart, PRODUCTS.filter(p => !p.boxOnly));
      toast('Harvest basket cleared');
    }
    renderShop(false);
    renderCart();
    basketHeading.focus({ preventScroll: true });
  });

  $('.shop-layout').addEventListener('click', e => {
    const rm = e.target.closest('[data-remove-line]');
    if (rm) {
      const id = rm.dataset.removeLine;
      const delta = -(cart[id] || 0);
      if (delta) adjustCartItem(id, delta, false);
      return;
    }
    const button = e.target.closest('[data-pick], [data-inc], [data-dec]');
    if (!button) return;
    const { pick, inc, dec } = button.dataset;
    const id = pick || inc || dec;
    if (button.getAttribute('aria-disabled') === 'true') return;
    const inBasket = basketLines.contains(button);
    const restoreFocus = document.activeElement === button;
    adjustCartItem(id, dec ? -1 : 1, !inBasket && !dec);
    const area = inBasket ? basketLines : (boxMode ? (boxRecipeView || basketLines) : marketGrid);
    const action = pick ? 'pick' : dec ? 'dec' : 'inc';
    const updated = area.querySelector(`[data-${action}="${id}"]`);
    if (restoreFocus) (updated || (inBasket ? basketHeading : area.querySelector(`[data-pick="${id}"], [data-inc="${id}"]`)))?.focus({ preventScroll: true });
    if (restoreFocus && button === suggestionButton) basketHeading.focus({ preventScroll: true });
  });

  function stepCategory(step) {
    if (boxMode) return;
    shopFarmFilter = '';
    shopCategoryIdx = (shopCategoryIdx + step + CATEGORIES.length) % CATEGORIES.length;
    shopCategory = CATEGORIES[shopCategoryIdx].id;
    renderShop(true, step);
    if (stageLive) stageLive.textContent = `Viewing ${CATEGORIES[shopCategoryIdx].label}`;
  }

  document.querySelectorAll('[data-cat-step]').forEach(btn => btn.addEventListener('click', () => {
    stepCategory(Number(btn.dataset.catStep));
  }));
  farmStage?.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    if (e.target.closest('input, textarea, select')) return;
    e.preventDefault();
    stepCategory(e.key === 'ArrowRight' ? 1 : -1);
  });

  $('[data-farm-filter-clear]')?.addEventListener('click', () => {
    shopFarmFilter = '';
    renderShop(true, 0);
  });
  stageEmpty?.querySelector('[data-stage-clear]')?.addEventListener('click', () => {
    shopFarmFilter = '';
    renderShop(true, 0);
  });
  document.querySelectorAll('[name="shop-fulfilment"]').forEach(radio => radio.addEventListener('change', () => {
    shopFulfilment = radio.value;
    renderCart();
  }));

  document.querySelectorAll('[name="box-size"]').forEach(radio => radio.addEventListener('change', () => {
    const size = Number(radio.value);
    if (itemCount(boxCart) > size) {
      $(`[name="box-size"][value="${boxSize}"]`).checked = true;
      toast(`Remove items before switching to a ${size}-item box.`);
      return;
    }
    boxSize = size;
    setRecipeStatus('');
    renderShop();
    renderCart();
  }));
  fulfilment.addEventListener('change', renderCart);

  async function applyCookingPrompt(promptText) {
    if (!boxMode || fillingRecipe) return;
    const cleanPrompt = (promptText ?? boxPrompt?.value ?? '').trim().replace(/\s+/g, ' ');
    const remaining = boxSize - itemCount(boxCart);
    if (!remaining) {
      setRecipeStatus(`Your ${boxSize}-item box is already full — remove an item or pick Family (8 items).`, 'miss');
      return;
    }
    const startingSize = boxSize, startingCart = JSON.stringify(boxCart);
    fillingRecipe = true;
    setRecipeStatus(cleanPrompt ? `Checking farm stock for "${cleanPrompt}"…` : 'Finding a recipe…');
    renderCart();
    const suggestion = await requestRecipe(remaining, cleanPrompt);
    fillingRecipe = false;
    if (!boxMode || boxSize !== startingSize || JSON.stringify(boxCart) !== startingCart) {
      setRecipeStatus('');
      renderCart();
      return;
    }
    const itemNames = ids => ids.map(id => PRODUCTS.find(p => p.id === id)?.name).filter(Boolean).join(', ');
    const sourceTag = suggestion?.source === 'groq' ? `Groq AI (${suggestion.name}) · ` : '';
    if (cleanPrompt) {
      const candidates = suggestion ? suggestion.ids : matchRecipeIngredients(cleanPrompt);
      const wantsExtra = /\b(extra|more|another|double|2|two)\b/i.test(cleanPrompt);
      const freshMatches = candidates.filter(id => !boxCart[id]);
      const alreadyIn = candidates.filter(id => boxCart[id]);
      const chosenPool = freshMatches.length ? freshMatches : (wantsExtra ? candidates : []);
      const toAdd = chosenPool.slice(0, remaining);
      const skipped = chosenPool.length - toAdd.length;
      toAdd.forEach(id => boxCart[id] = (boxCart[id] || 0) + 1);
      if (toAdd.length) {
        activeRecipe = buildRecipePlan(cleanPrompt, [...toAdd, ...alreadyIn], suggestion);
        const left = remaining - toAdd.length;
        const tail = skipped > 0 ? ` (box full · ${skipped} more matched)`
          : alreadyIn.length ? ` · ${itemNames(alreadyIn)} already in box`
          : left ? ` · ${left} slot${left === 1 ? '' : 's'} left`
          : ' · Box complete!';
        setRecipeStatus(`${sourceTag}Auto-added ${itemNames(toAdd)}${tail}`, 'added');
        toast(`Added ${toAdd.length} matching ingredient${toAdd.length === 1 ? '' : 's'}`);
      } else if (alreadyIn.length) {
        activeRecipe = buildRecipePlan(cleanPrompt, alreadyIn, suggestion);
        setRecipeStatus(`${sourceTag}Already in your box: ${itemNames(alreadyIn)}. Tap + in your basket for another pack.`, 'miss');
      } else {
        const missNote = suggestion?.note || `No matching Harvest Box stock for "${cleanPrompt}" — we carry leafy greens, cherry tomatoes, herbs, oyster mushrooms, eggs & barramundi.`;
        setRecipeStatus(`${sourceTag}${missNote}`, 'miss');
      }
      renderShop();
      renderCart();
      return;
    }
    const fallback = [pairing()?.id, ...recipeOrder].filter(id => id && !boxCart[id]);
    const ids = suggestion?.ids || [...new Set(fallback)].slice(0, remaining);
    ids.forEach(id => boxCart[id] = (boxCart[id] || 0) + 1);
    activeRecipe = buildRecipePlan(suggestion?.name || '', Object.keys(boxCart), suggestion);
    setRecipeStatus(suggestion ? `${suggestion.source === 'groq' ? 'Groq AI · ' : ''}${suggestion.name} · ${ids.length} added` : `Suggested harvest mix · ${ids.length} added`, 'added');
    renderShop();
    renderCart();
  }

  boxPromptForm?.addEventListener('submit', e => {
    e.preventDefault();
    applyCookingPrompt(boxPrompt?.value || '');
  });
  recipeChips.forEach(chip => chip.addEventListener('click', () => {
    const idea = chip.dataset.recipeIdea || '';
    if (boxPrompt) boxPrompt.value = idea;
    applyCookingPrompt(idea);
  }));

  function renderShopRoute() {
    $('[data-view="shop"]').dataset.shopMode = boxMode ? 'box' : 'shop';
    document.querySelectorAll('[data-box-only]').forEach(el => el.hidden = !boxMode);
    document.querySelectorAll('[data-shop-only]').forEach(el => el.hidden = boxMode);
    $('[data-shop-title]').textContent = boxMode ? 'Build a Harvest Box' : 'Shop farms';
    $('[data-shop-intro]').textContent = boxMode ? 'Pick a box size, fill it with fresh harvests, and choose delivery or pickup.'
      : 'Farm-gate prices, harvested this week. +30 water per order.';
    $('[data-basket-title]').textContent = boxMode ? 'Your harvest box' : 'Harvest basket';
    $('[data-checkout-label]').textContent = boxMode ? 'Place PayNow order' : 'Place order';
    viewToggleBtns.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.shopView === shopViewMode));
    if (boxMode) {
      if (farmStage) farmStage.hidden = true;
      if (marketPanel) marketPanel.hidden = true;
      if (boxRecipeSection) boxRecipeSection.hidden = !activeRecipe;
      farmScene?.setVisible(false);
    } else {
      if (boxRecipeSection) boxRecipeSection.hidden = true;
      const showStall = shopViewMode === 'stall' && !farmSceneFailed;
      if (farmStage) farmStage.hidden = !showStall;
      if (marketPanel) marketPanel.hidden = showStall;
      if (showStall) {
        ensureFarmScene(0);
        farmScene?.setVisible(true);
      } else {
        farmScene?.setVisible(false);
      }
    }
    renderShop();
    renderCart();
  }
  addEventListener('hashchange', () => {
    const isShopView = !$('[data-view="shop"]').hidden;
    const nextMode = location.hash === '#harvest-box';
    if (nextMode !== boxMode) {
      if (nextMode) {
        if (!itemCount(boxCart)) activeRecipe = null;
        if (boxPrompt) boxPrompt.value = '';
        setRecipeStatus('');
      }
      boxMode = nextMode;
      cart = boxMode ? boxCart : shopCart;
      setBasketDrawer(false);
      renderShopRoute();
    } else if (!boxMode && isShopView && shopViewMode === 'stall' && !farmSceneFailed) {
      ensureFarmScene(0);
      farmScene?.setVisible(true);
    } else if (!isShopView) {
      farmScene?.setVisible(false);
    }
    if (!isShopView) setBasketDrawer(false);
  });

  /* ---------- My orders ---------- */
  const orders = EC.read(ordersKey, null) || [
    { id: '#1051', date: '26 Nov', farm: 'tengah', status: 'On the way', items: [{ name: 'Thai Basil', qty: 1, price: 2.2, was: 3.5 }, { name: 'Mint', qty: 2, price: 2.2, was: 3.2 }] },
    { id: '#1042', date: '21 Nov', farm: 'kranji', status: 'Delivered', items: [{ name: 'Kai Lan', qty: 2, price: 2.8, was: 3.9 }, { name: 'Bayam', qty: 1, price: 2.5, was: 3.4 }] },
    { id: '#0987', date: '14 Nov', farm: 'neotiew', status: 'Delivered', items: [{ name: 'Cherry Tomato', qty: 3, price: 4.2, was: 5.9 }] }
  ];
  const sum = (o, k) => o.items.reduce((n, i) => n + i.qty * (k === 'saved' ? i.was - i.price : i.price), 0) + (k === 'saved' ? 0 : (o.fee || 0));
  $('[data-home-produce]').innerHTML = PRODUCTS.filter(p => ['kailan', 'xbc', 'tomato', 'spinach'].includes(p.id)).map(p => {
    const pct = p.was && p.was > p.price ? Math.round((p.was - p.price) / p.was * 100) : 0;
    return `<article class="card market-card">
      <span class="market-art" aria-hidden="true">${cropArt(p)}</span>
      <h3>${esc(p.name)}</h3>
      <small>${esc(farmName(p.farm))} · ${esc(p.unit)}</small>
      <div class="market-price-row">
        <strong>${money(p.price)}</strong>
        ${p.was ? `<s>${money(p.was)}</s>` : ''}
        ${pct ? `<span class="harvest-save">-${pct}%</span>` : ''}
      </div>
      <small>${p.stock} packs left today</small>
      <a href="#shop" class="btn btn-primary btn-sm" data-home-category="${p.category}">Shop ${esc(p.name)}</a>
    </article>`;
  }).join('');
  $('[data-home-produce]').addEventListener('click', event => {
    const link = event.target.closest('[data-home-category]');
    if (!link) return;
    shopFarmFilter = '';
    shopCategory = link.dataset.homeCategory;
    const idx = CATEGORIES.findIndex(c => c.id === shopCategory);
    if (idx >= 0) shopCategoryIdx = idx;
    renderShop();
  });
  $('[data-home-farms]').innerHTML = FARMS.slice(0, 4).map(farm =>
    `<article class="card market-card shop-farm-card">
      <span class="shop-farm-zone">${esc(farm.area)}</span>
      <h3>${esc(farm.name)}</h3>
      <div class="farm-tags">${farm.produce.map(t => `<i>${esc(t)}</i>`).join('')}</div>
      <a href="#shop" data-home-farm="${farm.id}" class="btn btn-ghost btn-sm">Browse farm</a>
    </article>`
  ).join('');
  $('[data-home-farms]').addEventListener('click', event => {
    const link = event.target.closest('[data-home-farm]');
    if (!link) return;
    shopFarmFilter = link.dataset.homeFarm;
    renderShop();
  });
  const STATUS = { Confirmed: 'wait', 'On the way': 'go', Delivered: 'ok' };
  function renderOrders() {
    const latest = orders[0];
    const orderText = $('[data-home-order]');
    const orderSub = $('[data-home-order-sub]');
    const orderBadge = $('[data-home-order-badge]');
    if (latest) {
      const origin = latest.fulfilment ? `Harvest Box (${latest.fulfilment})` : farmName(latest.farm);
      const qty = latest.items.reduce((n, item) => n + item.qty, 0);
      orderText.textContent = `${latest.id} · ${origin}`;
      if (orderSub) orderSub.textContent = `${qty} item${qty === 1 ? '' : 's'} · ${money(sum(latest))} · ${latest.date}`;
      if (orderBadge) {
        orderBadge.hidden = false;
        orderBadge.className = `badge ${STATUS[latest.status] || 'ok'}`;
        orderBadge.textContent = latest.status;
      }
    } else {
      orderText.textContent = 'No orders yet — pick fresh greens to earn +30 water.';
      if (orderSub) orderSub.textContent = 'Orders and pickup tracking appear here';
      if (orderBadge) orderBadge.hidden = true;
    }
    document.querySelectorAll('[data-o-count]').forEach(el => el.textContent = orders.length);
    document.querySelectorAll('[data-o-spent]').forEach(el => el.textContent = money(orders.reduce((n, o) => n + sum(o), 0)));
    document.querySelectorAll('[data-saved]').forEach(el => el.textContent = money(orders.reduce((n, o) => n + sum(o, 'saved'), 0)));
    $('[data-my-orders]').innerHTML = orders.map(o => `<tr>
      <td>${o.id}</td><td>${o.date}</td><td>${o.fulfilment ? `Harvest Box<br><small>${esc(o.fulfilment)} · PayNow</small>` : `${farmName(o.farm)}${o.delivery ? `<br><small>${esc(o.delivery)}</small>` : ''}`}</td>
      <td class="wrap">${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join(', ')}</td>
      <td>${money(sum(o))}</td><td><span class="badge ${STATUS[o.status]}">${o.status}</span></td></tr>`).join('');
  }

  $('[data-checkout]').addEventListener('click', () => {
    if (boxMode && (itemCount(cart) !== boxSize || !fulfilment.value)) return;
    if (!boxMode) {
      for (const p of PRODUCTS) {
        if (cart[p.id] && cart[p.id] > p.stock) {
          cart[p.id] = p.stock;
          saveShopCart();
          renderShop();
          renderCart();
          return toast(`Adjusted ${p.name} to available farm stock (${p.stock}).`);
        }
      }
    }
    const byFarm = {};
    PRODUCTS.filter(p => cart[p.id]).forEach(p => (byFarm[boxMode ? 'harvest-box' : p.farm] ||= [])
      .push({ name: p.name, qty: cart[p.id], price: p.price, was: p.was ?? p.price }));
    const farms = Object.keys(byFarm);
    if (!farms.length) return;
    const date = new Date().toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
    let next = Math.max(0, ...orders.map(o => +o.id.slice(1))) + 1;
    const perFarmFee = !boxMode && shopFulfilment === 'delivery' ? 4 : 0;
    const deliveryNote = !boxMode ? (shopFulfilment === 'delivery' ? 'Delivery ($4.00)' : 'Farm Pickup') : '';
    farms.forEach(f => orders.unshift({
      id: '#' + next++, date, farm: f, status: 'Confirmed', items: byFarm[f],
      ...(perFarmFee > 0 && { fee: perFarmFee }),
      ...(!boxMode && { delivery: deliveryNote }),
      ...(boxMode && { fulfilment: fulfilment.value, payment: 'paynow' })
    }));
    EC.write(ordersKey, orders);
    Object.keys(cart).forEach(k => delete cart[k]);
    if (!boxMode) {
      saveShopCart();
      farmScene?.updateCartState(shopCart, PRODUCTS.filter(p => !p.boxOnly));
    } else {
      fulfilment.value = '';
      recipeStatus.textContent = '';
    }
    setBasketDrawer(false);
    renderShop(); renderCart(); renderOrders();
    addWater(30 * farms.length, `Order placed · +${30 * farms.length} water`);
    location.hash = '#orders';
  });

  /* ---------- Farm map ---------- */
  const shopFarmBtn = $('[data-shop-farm]');
  const activeFarm = () => (document.querySelector('.farm-item.active') || {}).dataset?.id || FARMS[0].id;
  const syncShopBtn = () => { shopFarmBtn.textContent = `Shop ${farmName(activeFarm())}`; };
  $('[data-map]').addEventListener('farmselect', syncShopBtn);
  shopFarmBtn.addEventListener('click', () => {
    shopFarmFilter = activeFarm();
    renderShop();
    location.hash = '#shop';
  });

  /* ---------- Settings ---------- */
  const profile = EC.read(profileKey, { phone: '', address: '', notify: { orders: true, harvest: true, tree: false, news: false } });
  const pf = $('[data-profile]');
  pf.pname.value = user.name; pf.pemail.value = user.email; pf.phone.value = profile.phone; pf.address.value = profile.address;
  pf.querySelectorAll('input').forEach(i => i.addEventListener('input', () => setError(i, '')));
  pf.addEventListener('submit', e => {
    e.preventDefault();
    const name = pf.pname.value.trim(), phone = pf.phone.value.trim();
    let ok = setError(pf.pname, name ? '' : 'Enter your name.');
    ok = setError(pf.phone, !phone || /^\+?[\d\s]{8,15}$/.test(phone) ? '' : 'Enter a valid phone number, e.g. +65 9123 4567.') && ok;
    if (!ok) return;
    profile.phone = phone; profile.address = pf.address.value.trim();
    EC.write(profileKey, profile);
    const users = EC.read('ec_users', {});
    if (users[user.email]) { users[user.email].name = name; EC.write('ec_users', users); }
    user.name = name; fillUser(user);
    toast('Profile saved');
  });
  initPrefs(profile, profileKey);
  initAvatar(profile, profileKey, 'Profile photo');

  mountBot({
    title: 'Ask EverCrop',
    placeholder: 'Ask about shopping, orders or rewards…',
    quick: ['What is my latest order status?', 'How much have I saved?', 'How do I grow my tree?'],
    greeting: 'Hi! Ask me about shopping, your orders, savings or tree rewards.',
    translations: {
      zh: ['你好！你可以问我有关购物、订单、节省金额或树木奖励的问题。', '我最近的订单是什么状态？', '我省了多少钱？', '怎样让我的树长大？'],
      ms: ['Hai! Tanya saya tentang membeli-belah, pesanan, penjimatan atau ganjaran pokok.', 'Apakah status pesanan terbaru saya?', 'Berapa banyak yang telah saya jimat?', 'Bagaimana cara menumbuhkan pokok saya?'],
      ta: ['வணக்கம்! ஷாப்பிங், உங்கள் ஆர்டர்கள், சேமிப்பு அல்லது மர வெகுமதிகள் பற்றிக் கேளுங்கள்.', 'என் சமீபத்திய ஆர்டரின் நிலை என்ன?', 'நான் எவ்வளவு சேமித்துள்ளேன்?', 'என் மரத்தை எப்படி வளர்ப்பது?']
    },
    getLanguage: () => profile.lang,
    getContext: () => ({
      view: 'shopper',
      summary: {
        orderCount: orders.length,
        latestOrderStatus: orders[0]?.status,
        latestOrderTotalSgd: orders.length ? Number(sum(orders[0]).toFixed(2)) : undefined,
        orderTotalSgd: Number(orders.reduce((n, o) => n + sum(o), 0).toFixed(2)),
        savingsSgd: Number(orders.reduce((n, o) => n + sum(o, 'saved'), 0).toFixed(2)),
        treeWater: state.water,
        waterToNextStage: Math.max(0, (STAGE_AT.find(value => value > state.water) ?? state.water) - state.water),
        waterToFullTree: Math.max(0, STAGE_AT.at(-1) - state.water),
        checkInStreak: state.streak,
        checkedInToday: state.lastCheckin === today,
        produceBoxesEarned: state.boxes
      }
    })
  });

  show(); renderTree(); renderShopRoute(); renderOrders(); syncShopBtn();
}
