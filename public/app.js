const $ = s => document.querySelector(s);
const root = $('#main');
const modal = $('#modal');
let main = root;
let data = { user: null, crops: [], orders: [], requests: [] };

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const money = v => `SLE ${Number(v).toFixed(2)}`;
const cats = ['Grains', 'Vegetables', 'Fruits', 'Roots & Tubers', 'Legumes'];
const opts = a => a.map(x => `<option>${esc(x)}</option>`).join('');
const field = (label, name, type = 'text', extra = '') =>
  `<label>${label}<input name="${name}" type="${type}" required ${extra}></label>`;
const select = (label, name, a) =>
  `<label>${label}<select name="${name}">${opts(a)}</select></label>`;
const area = (label, name) =>
  `<label>${label}<textarea name="${name}" required rows="4"></textarea></label>`;
const hero = (k, t, p) =>
  `<section class="pagehero"><div class="wrap"><span class="kicker">${k}</span><h1>${t}</h1><p>${p}</p></div></section>`;
const section = s => `<section class="wrap section">${s}</section>`;
const btn = (t, v, cls = '') => `<button type="button" class="${cls}" data-go="${v}">${t}</button>`;
const status = s => `<span class="status" data-status="${esc(s)}">${esc(s)}</span>`;
const empty = s => `<div class="empty">${s}</div>`;
const form = (id, body, button) =>
  `<form class="form" id="${id}">${body}<p class="error" role="alert"></p><button type="submit">${button}</button></form>`;
const values = f => Object.fromEntries(new FormData(f));

const iconPaths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  learning: 'M2 5h8v14H2z M14 5h8v14h-8z M10 7h4',
  tutor: 'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5',
  examlinks: 'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
  sell: 'M12 20V8 M7 13l5-5 5 5 M4 16v5h16v-5',
  market: 'M3 4h2l3 12h11l2-9H6 M9 21h.1 M18 21h.1',
  orders: 'M4 5h16v16H4z M8 3v4 M16 3v4 M8 12h8',
  jobs: 'M3 7h18v14H3z M8 7V3h8v4 M3 13h18',
  documents: 'M5 3h10l4 4v14H5z M15 3v5h4 M8 12h8 M8 16h8',
  civic: 'M3 9l9-6 9 6 M5 10v8 M12 10v8 M19 10v8 M3 21h18',
  services: 'M4 5h16M4 12h16M4 19h16',
  energy: 'M13 2L4 14h7l-1 8 10-12h-7l1-8z',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M2 12h20 M12 2a16 16 0 0 1 0 20 M12 2a16 16 0 0 0 0 20',
  health: 'M12 21 4 13C-1 7 7 2 12 8c5-6 13-1 8 5z',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 11v5 M12 7.5h.01',
  passport: 'M5 3h14v18H5z M5 17h14 M12 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M8 10h8 M12 6a7 7 0 0 1 0 8 M12 6a7 7 0 0 0 0 8',
  vehicle: 'M3 16v-4l3-5h12l3 5v4H3z M3 12h18 M5 16v3 M19 16v3 M7 14h.01 M17 14h.01',
  licence: 'M3 6h18v12H3z M7 15c0-3 6-3 6 0 M10 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M16 10h2 M16 14h2',
  youth: 'M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M7 20v-2a5 5 0 0 1 10 0v2 M4 7a2 2 0 0 0 0 4 M20 7a2 2 0 1 1 0 4 M2 18v-2a3 3 0 0 1 3-3 M22 18v-2a3 3 0 0 0-3-3',
  tuition: 'M2 10l10-5 10 5-10 5z M6 12v5c3 3 9 3 12 0v-5 M22 10v6',
  external: 'M13 5h6v6 M19 5l-8 8 M19 13v6H5V5h6',
  forward: 'M5 12h14 M13 6l6 6-6 6',
  admin: 'M12 3l8 3v7c0 4-8 8-8 8s-8-4-8-8V6z M8 12l3 3 5-6',
  contact: 'M4 4h16v13H9l-5 4z M8 9h8 M8 12h5',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  voice: 'M11 5L6 9H2v6h4l5 4V5z M15.5 8.5a5 5 0 0 1 0 7 M18.5 6a9 9 0 0 1 0 12',
  pin: 'M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z M12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  check: 'M20 6L9 17l-5-5',
  leaf: 'M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75'
};

function uiIcon(k, size = 20) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[k] || iconPaths.dashboard}"/></svg>`;
}

async function api(url, body) {
  const r = await fetch('/api/' + url, body ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  } : {});
  const j = await r.json();
  if (!r.ok) throw Error(j.message || 'Request failed');
  return j;
}

async function refresh() {
  data = await api('portal');
}

function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.style.display = 'block';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { el.style.display = 'none'; }, 3600);
}

function go(v) {
  if (data.user && document.body.dataset.page === 'dashboard' && v !== 'home') {
    location.hash = v;
    return;
  }
  if (['jobs', 'documents', 'examlinks'].includes(v)) {
    if (!data.user) return auth();
    location.href = 'dashboard.html#' + v;
    return;
  }
  location.href = (v === 'home' ? 'index' : v) + '.html';
}

function cards(crops) {
  if (!crops.length) {
    return empty('<strong>No harvests listed yet.</strong><p class="muted" style="margin:8px 0 0">Registered farmers can publish fresh local crops with photos and prices directly from their workspace.</p>');
  }
  return `<div class="grid">${crops.map(c => `
    <article class="card crop-card">
      <div class="cropimg">
        ${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}">` : uiIcon('leaf')}
        <span class="crop-badge">${esc(c.category)}</span>
      </div>
      <div class="pad">
        <div class="crop-card-top">
          <h3>${esc(c.name)}</h3>
          <span class="price">${money(c.price)}<small>/${esc(c.unit)}</small></span>
        </div>
        <p class="muted" style="margin:0">${esc(c.description)}</p>
        <div class="crop-meta">
          <span>${esc(c.location)}</span>
          <span>${c.quantity} ${esc(c.unit)} left</span>
          ${c.farmerName ? `<span>By ${esc(c.farmerName)}</span>` : ''}
        </div>
        <button type="button" data-crop="${c.id}" style="margin-top:auto">View &amp; order →</button>
      </div>
    </article>`).join('')}</div>`;
}

function requestLocation({ latitude, longitude }) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return '';
  const coordinates = `${latitude}, ${longitude}`;
  const query = encodeURIComponent(coordinates);
  return `<p class="muted" style="margin:6px 0 0">Reported location ${coordinates} ·
    <a href="https://www.google.com/maps/search/?api=1&amp;query=${query}" target="_blank" rel="noopener noreferrer">View on map</a></p>`;
}

function getComplaintLocation() {
  if (!window.isSecureContext) throw Error('Open CivicTrack over HTTPS to share your location.');
  if (!navigator.geolocation) throw Error('This browser does not support location access. Try another browser.');

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(({ coords: { latitude, longitude } }) => {
      resolve({ latitude, longitude });
    }, ({ code }) => {
      const messages = {
        1: 'Allow location access in your browser settings, then try again.',
        2: 'Your location is unavailable. Turn on device location services, then try again.',
        3: 'Finding your location took too long. Please try again.'
      };
      reject(Error(messages[code] || 'Could not get your location. Please try again.'));
    }, { timeout: 15000, maximumAge: 0 });
  });
}

function complaintLocation(record, allowAttach) {
  const location = requestLocation(record);
  if (location || !allowAttach || record.requestType !== 'complaint') return location;
  return `<div style="margin-top:8px">
    <button type="button" class="btn-soft" data-attach-location="${record.id}"
      aria-describedby="complaint-location-${record.id}">Add current location</button>
    <p id="complaint-location-${record.id}" class="muted" role="status" style="margin:6px 0 0">Share your device's current location with the administrators reviewing this complaint.</p>
  </div>`;
}

async function attachComplaintLocation(button) {
  if (button.disabled) return;
  const id = Number(button.dataset.attachLocation);
  const controls = button.parentElement;
  const message = controls.querySelector('[role="status"]');
  button.disabled = true;
  message.textContent = 'Getting your location…';
  try {
    const coordinates = await getComplaintLocation();
    if (!controls.isConnected) return;
    message.textContent = 'Sending your location…';
    const location = await api(`requests/${id}/location`, coordinates);
    const record = data.requests.find(request => request.id === id);
    if (record) Object.assign(record, location);
    controls.innerHTML = requestLocation(location);
    controls.querySelector('a')?.focus();
    toast('Location added to your complaint.');
  } catch (error) {
    message.textContent = `Complaint already submitted. ${error.message}`;
  } finally {
    button.disabled = false;
  }
}

function records(a, kind, allowAttach = false) {
  if (!a.length) return empty('No records yet.');
  return `<div class="info-stack">${a.map(x => `
    <div class="record">
      <div class="record-head">
        <strong><span class="mono">${kind === 'orders' ? 'ORD-' : 'CIV-'}${x.id}</span> · ${esc(x.name || x.subject)}</strong>
        ${status(x.status)}
      </div>
      <p class="muted" style="margin:0">${kind === 'orders' ? `${x.quantity} units · ${money(x.total)}` : esc(x.requestType)}</p>
      ${kind === 'requests' ? complaintLocation(x, allowAttach) : ''}
    </div>`).join('')}</div>`;
}

const roleChoices = [
  ['citizen', 'Citizen', 'Civic requests & IDs'],
  ['farmer', 'Farmer', 'Sell local harvests'],
  ['student', 'Student', 'WAEC & study library'],
  ['teacher', 'Teacher', 'Share lesson PDFs'],
  ['trader', 'Trader', 'Buy produce in bulk'],
  ['job seeker', 'Job Seeker', 'CVs & opportunities'],
  ['business owner', 'Business', 'Supply & orders']
];

function authFormMarkup(register = false) {
  return `
    <div class="auth-tabs" role="tablist">
      <button type="button" class="${register ? '' : 'active'}" data-auth="login">Sign in</button>
      <button type="button" class="${register ? 'active' : ''}" data-auth="register">Create account</button>
    </div>
    ${form('auth', `
      <input type="hidden" name="action" value="${register ? 'register' : 'login'}">
      ${register ? `
        ${field('Full name', 'name')}
        <div style="margin-bottom:14px">
          <span style="display:block;font-size:.9rem;font-weight:700;margin-bottom:6px">I am joining as</span>
          <div class="role-grid">
            ${roleChoices.map(([val, label, sub], idx) => `
              <label class="role-choice">
                <input type="radio" name="role" value="${val}" ${idx === 0 ? 'checked' : ''}>
                <span>${label}</span>
                <small>${sub}</small>
              </label>`).join('')}
          </div>
        </div>` : ''}
      ${field('Email address', 'email', 'email')}
      ${field('Password', 'password', 'password', 'minlength="8" maxlength="128" placeholder="At least 8 characters"')}
    `, register ? 'Create free account →' : 'Sign in to workspace →')}
  `;
}

function renderPage() {
  const u = data.user;
  const page = document.body.dataset.page;
  const v = page === 'dashboard' && !u ? page : location.hash.slice(1) || page || 'home';
  const links = [
    ['home', 'Home'],
    ['about', 'About'],
    ['services', 'Services'],
    ['market', 'Crop Market'],
    ['learning', 'Education'],
    ['jobs', 'Jobs'],
    ['civic', 'Citizen Services'],
    ['contact', 'Contact']
  ];
  $('#nav').innerHTML = links.map(([id, t]) =>
    `<a href="${id === 'home' ? 'index' : id}.html" class="${id === v ? 'active' : ''}" ${id === v ? 'aria-current="page"' : ''}>${t}</a>`
  ).join('');
  $('#account').textContent = u ? 'Workspace' : 'Sign in';

  if (!u && !['home', 'market', 'about', 'services', 'contact', 'login'].includes(v)) {
    main.innerHTML = hero('Private citizen services', 'Sign in to continue', 'Your requests, documents, and personal records are protected inside your account.') +
      section(`<div class="empty"><p style="margin-bottom:16px">Sign in or create a free CivicTrack SL account to access this tool.</p>${btn('Sign in or create account →', 'auth', 'gold')}</div>`);
    return;
  }

  const available = data.crops.filter(c => c.status === 'available');

  if (v === 'contact') {
    main.innerHTML = hero('Get in touch', 'Contact CivicTrack SL', 'Reach our support desk, report an issue, or share feedback about this platform.') +
      section(`
        <div class="split-grid">
          <div class="info-stack">
            <div class="info-card">
              <span class="kicker">Community Desk</span>
              <h3>Freetown Innovation Hub</h3>
              <p class="muted" style="margin:0">Supporting digital inclusion across Western Area, Bo, Kenema, Makeni, Koidu, and Port Loko.</p>
            </div>
            <div class="info-card">
              <span class="kicker">Support Hours</span>
              <h3>Monday – Saturday</h3>
              <p class="muted" style="margin:0">08:00 – 17:00 GMT · Messages submitted here are stored directly for administrator review.</p>
            </div>
            <div class="info-card">
              <span class="kicker">Prototype Disclosure</span>
              <h3>Academic Digital Commons</h3>
              <p class="muted" style="margin:0">CivicTrack SL is an academic prototype built to demonstrate inclusive civic, educational, and agricultural services.</p>
            </div>
          </div>
          <div>${form('contact', field('Full name', 'name') + field('Email address', 'email', 'email') + area('How can we help?', 'message'), 'Send message →')}</div>
        </div>
      `);
  } else if (v === 'login') {
    main.innerHTML = section(`
      <div class="login-shell">
        <div class="login-showcase">
          <div>
            <span class="kicker" style="color:var(--gold-bright)">CivicTrack SL · Account Access</span>
            <h1>One account for <em>every</em> community tool.</h1>
            <p>Sign in or register in seconds to access your role-tailored Sierra Leone workspace — whether you are trading produce, preparing for WAEC, or tracking civic requests.</p>
            <div class="login-highlights">
              <div class="login-highlight-item">
                <span class="login-highlight-icon">${uiIcon('civic', 18)}</span>
                <div><strong>Personal role workspace</strong><small>Menus and tools adapt to Citizen, Farmer, Student, Teacher, Trader, or Job Seeker.</small></div>
              </div>
              <div class="login-highlight-item">
                <span class="login-highlight-icon">${uiIcon('market', 18)}</span>
                <div><strong>Direct marketplace &amp; records</strong><small>Publish crops, place orders, store private CVs, and track CIV requests.</small></div>
              </div>
              <div class="login-highlight-item">
                <span class="login-highlight-icon">${uiIcon('voice', 18)}</span>
                <div><strong>Inclusive voice &amp; reading modes</strong><small>Read pages aloud, dictate text, or enable high contrast anytime.</small></div>
              </div>
            </div>
          </div>
          <div class="login-footer-pill">16 Districts · ${available.length} Live Harvest Listings</div>
        </div>
        <div class="login-panel">
          <div class="auth-card" id="inlineAuthCard">
            ${u ? `
              <span class="kicker">Active Session</span>
              <h2 style="margin-top:6px">Signed in as ${esc(u.name)}</h2>
              <p class="muted">You are currently logged in with a <strong style="text-transform:capitalize">${esc(u.role)}</strong> account (${esc(u.email)}).</p>
              <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px">
                <a class="public-button" href="dashboard.html">Open my workspace →</a>
                <button type="button" class="btn-soft" data-go="logout">Sign out</button>
              </div>
            ` : `
              <span class="kicker">Welcome</span>
              <h2 style="margin-top:6px">Sign in or create an account</h2>
              <p class="muted" style="margin-bottom:4px">Choose your role to unlock your workspace immediately.</p>
              ${authFormMarkup(false)}
            `}
          </div>
        </div>
      </div>
    `);
  } else if (v === 'market') {
    main.innerHTML = hero('Community crop market', 'Buy fresh. Support local.', 'Order produce directly from registered farmers across Sierra Leone.') +
      section(`
        <div class="filters">
          <input id="search" placeholder="Search crops, locations, or farmers..." aria-label="Search crops">
          <select id="category" aria-label="Category">${opts(['All', ...cats])}</select>
        </div>
        <div class="category-pills" id="catPills" role="group" aria-label="Filter by category">
          ${['All', ...cats].map(c => `<button type="button" class="cat-pill ${c === 'All' ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
        <div id="results">${cards(available)}</div>
      `);
    const filter = () => {
      const q = $('#search').value.toLowerCase();
      const cat = $('#category').value;
      $('#catPills').querySelectorAll('.cat-pill').forEach(p => p.classList.toggle('active', p.dataset.cat === cat));
      $('#results').innerHTML = cards(available.filter(c =>
        `${c.name} ${c.location} ${c.farmerName || ''} ${c.description}`.toLowerCase().includes(q) &&
        (cat === 'All' || c.category === cat)
      ));
    };
    $('#search').oninput = filter;
    $('#category').onchange = filter;
    $('#catPills').onclick = e => {
      const b = e.target.closest('.cat-pill');
      if (!b) return;
      $('#category').value = b.dataset.cat;
      filter();
    };
  } else if (v === 'jobs' || v === 'documents' || v === 'examlinks') {
    renderExtra(v);
  } else if (v === 'learning') {
    renderLearning();
  } else if (v === 'dashboard') {
    renderDashboard(u);
  } else if (v === 'civic') {
    main.innerHTML = hero('Citizen services', 'Civic services', 'Submit complaints or document requests and track every step.') +
      section(`
        ${document.body.dataset.page === 'dashboard' ? popularWorkspaceServices(u.role) : ''}
        <div class="split-grid">
          <div>${form('request',
            select('Request type', 'requestType', ['complaint', 'birth']) +
            field('Subject', 'subject') + area('Description', 'description') +
            '<p id="complaintLocationNote" class="muted">You can add your current location after submitting your complaint.</p>',
            'Submit civic request →')}</div>
          <div>
            <h2 style="margin-bottom:14px">My submitted requests</h2>
            ${records(data.requests, 'requests', true)}
          </div>
        </div>
      `);
    const requestType = $('#request').elements.requestType;
    requestType.onchange = () => {
      $('#complaintLocationNote').hidden = requestType.value !== 'complaint';
      $('#request .error').textContent = '';
    };
  } else if (v === 'sell') {
    main.innerHTML = hero('Farmer marketplace', 'Sell your harvest', 'Publish your crop listing with photos, quantities, and unit pricing.') +
      section(u.role === 'farmer'
        ? form('sell',
            field('Crop name', 'name') +
            select('Category', 'category', cats) +
            field('Quantity', 'quantity', 'number', 'min="1"') +
            select('Unit', 'unit', ['kg', 'bag', 'basket', 'bundle', 'crate']) +
            field('Price per unit (SLE)', 'price', 'number', 'min="1" step=".01"') +
            field('Farm location', 'location', 'text', 'placeholder="e.g. Bo District, Kenema, Makeni"') +
            area('Description', 'description') +
            '<label>Crop photo (optional, max 5 MB)<input name="image" type="file" accept="image/png,image/jpeg,image/webp"></label>',
            'Publish crop listing →')
        : empty('A farmer account is required to publish harvests.'));
  } else if (v === 'orders') {
    main.innerHTML = hero('Purchase history', 'My orders', 'Track your crop orders, quantities, and payment totals.') +
      section(records(data.orders, 'orders'));
  } else if (v === 'admin' && u.role === 'admin') {
    main.innerHTML = hero('Administration', 'Admin portal', 'Review platform users, crops, orders, and citizen requests.') +
      section('<div id="adminRecords">Loading...</div>');
    loadAdmin();
  } else {
    main.innerHTML = section(empty('Page not found.'));
  }
}

function show(body) {
  modal.innerHTML = '<button type="button" class="close" data-close aria-label="Close">×</button>' + body;
  if (!modal.open) modal.showModal();
}

function auth(register = false) {
  show(`<span class="kicker">Welcome to CivicTrack SL</span><h2 style="margin-top:6px">${register ? 'Create your account' : 'Sign in to your account'}</h2>${authFormMarkup(register)}`);
}

function order(c) {
  if (!c) return;
  if (!data.user) return auth();
  show(`
    <span class="kicker">Place crop order</span>
    <h2 style="margin-top:6px">${esc(c.name)}</h2>
    <p class="muted">${c.quantity} ${esc(c.unit)} available in ${esc(c.location)} · <strong>${money(c.price)}</strong> per ${esc(c.unit)}</p>
    ${form('order',
      `<input type="hidden" name="cropId" value="${c.id}">` +
      field('Order quantity', 'quantity', 'number', `min="1" max="${c.quantity}" value="1"`) +
      `<div class="info-card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center"><span>Estimated total</span><strong id="total" class="price">${money(c.price)}</strong></div>`,
      'Confirm order →')}
  `);
  modal.querySelector('[name=quantity]').oninput = e => {
    $('#total').textContent = money(c.price * Math.max(1, Number(e.target.value) || 0));
  };
}

async function loadAdmin() {
  try {
    const d = await api('admin');
    if (!$('#adminRecords')) return;
    const states = {
      crops: ['available', 'sold-out'],
      orders: ['pending', 'confirmed', 'ready', 'completed', 'cancelled'],
      requests: ['submitted', 'under-review', 'ready', 'resolved']
    };
    $('#adminRecords').innerHTML = Object.entries(d).map(([k, a]) => `
      <h2 style="margin:24px 0 12px;text-transform:capitalize">${esc(k)} (${a.length})</h2>
      ${a.length ? a.map(({ latitude, longitude, ...x }) => `
        <div class="record">
          <div style="margin-bottom:10px">${Object.entries(x).map(([key, val]) =>
            `<span class="muted">${esc(key)}:</span> <strong>${esc(val)}</strong> &nbsp; `
          ).join('')}</div>
          ${k === 'requests' && x.requestType === 'complaint'
            ? requestLocation({ latitude, longitude }) || '<p class="muted">Location pending</p>'
            : ''}
          ${states[k] ? form('adminUpdate',
            `<input type="hidden" name="table" value="${k}"><input type="hidden" name="id" value="${x.id}">${select('Update status', 'status', states[k])}`,
            'Update status') : ''}
        </div>`).join('') : empty('No records yet.')}
    `).join('');
  } catch (e) {
    toast(e.message);
  }
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-attach-location')) {
    await attachComplaintLocation(b);
    return;
  }
  if (b.hasAttribute('data-close')) modal.close();
  if (b.dataset.auth) {
    const inlineCard = b.closest('#inlineAuthCard');
    if (inlineCard) {
      inlineCard.innerHTML = authFormMarkup(b.dataset.auth === 'register');
    } else {
      auth(b.dataset.auth === 'register');
    }
  }
  if (b.dataset.crop) order(data.crops.find(c => c.id === Number(b.dataset.crop)));
  if (b.dataset.go) {
    const v = b.dataset.go;
    if (v === 'auth') auth();
    else if (v === 'logout') {
      await api('auth', { action: 'logout' });
      await refresh();
      go('home');
    } else {
      go(v);
    }
  }
});

$('#menu').onclick = () => {
  const n = $('#nav');
  const open = n.classList.toggle('open');
  $('#menu').setAttribute('aria-expanded', String(open));
};

$('#account').onclick = () => data.user ? go('dashboard') : auth();

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const b = f.querySelector('button[type="submit"], button:not([type=button])');
  if (f.id === 'request' && b.disabled) return;
  const err = f.querySelector('.error');
  if (err) err.textContent = '';
  if (b) b.disabled = true;
  try {
    const v = values(f);
    if (f.id === 'auth') {
      await api('auth', v);
      if (modal.open) modal.close();
      await refresh();
      go('dashboard');
    } else if (f.id === 'sell') {
      const file = v.image;
      v.image = null;
      if (file?.size) {
        if (file.size > 5 * 1024 * 1024) throw Error('Image exceeds 5 MB');
        v.image = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result);
          r.onerror = reject;
          r.readAsDataURL(file);
        });
      }
      v.quantity = Number(v.quantity);
      v.price = Number(v.price);
      await api('crops', v);
      await refresh();
      go('dashboard');
    } else if (f.id === 'order') {
      await api('orders', { cropId: Number(v.cropId), quantity: Number(v.quantity) });
      modal.close();
      await refresh();
      render();
    } else if (f.id === 'contact') {
      await api('contact', v);
      f.reset();
    } else if (f.id === 'request') {
      await api('requests', v);
      f.reset();
      await refresh();
      if (f.isConnected) render();
    } else if (f.getAttribute('id') === 'adminUpdate') {
      v.id = Number(v.id);
      await api('admin', v);
      await loadAdmin();
    }
    toast('Saved successfully.');
  } catch (e) {
    if (err) err.textContent = e.message;
    else toast(e.message);
  } finally {
    if (b) b.disabled = false;
  }
});

window.addEventListener('hashchange', render);
refresh().catch(e => {
  toast('Server unavailable: ' + e.message);
}).then(() => {
  render();
  startHomeReading();
});

const roleMenus = {
  student: [['learning', 'Learning centre'], ['examlinks', 'WAEC services']],
  teacher: [['learning', 'Teaching resources'], ['examlinks', 'WAEC services']],
  farmer: [['sell', 'Upload crops'], ['market', 'Crop marketplace'], ['orders', 'My purchases']],
  trader: [['market', 'Marketplace'], ['orders', 'Orders']],
  'job seeker': [['jobs', 'Find jobs'], ['documents', 'My documents']],
  'business owner': [['market', 'Marketplace'], ['orders', 'Orders']],
  admin: [['admin', 'Admin portal']]
};

function menuFor(u) {
  return [['dashboard', 'Overview'], ...(roleMenus[u.role] || []), ['civic', 'Civic requests'], ['services', 'Service directory'], ['tutor', 'AI tutor'], ['profile', 'My profile'], ['contact', 'Help & support']];
}

function render() {
  const u = data.user;
  if (document.body.dataset.page !== 'dashboard' || !u) {
    main = root;
    document.body.classList.remove('workspace-mode');
    renderPage();
    return;
  }
  let v = location.hash.slice(1) || 'dashboard';
  const nav = menuFor(u);
  if (!nav.some(x => x[0] === v)) {
    v = 'dashboard';
    history.replaceState(null, '', '#dashboard');
  }
  document.body.classList.add('workspace-mode');
  document.body.dataset.role = u.role;
  document.body.classList.add('role-' + u.role.replace(/ /g, '-'));

  if (!$('#workspaceContent')) {
    root.innerHTML = `
      <div class="workspace">
        <aside class="dash-side">
          <a class="dash-brand" href="index.html">CivicTrack SL</a>
          <span class="dash-label">Your Workspace</span>
          <nav>${nav.map(([k, t]) => `<a href="#${k}" data-view="${k}">${uiIcon(k)}<span>${t}</span></a>`).join('')}</nav>
          <div class="dash-side-bottom">
            <a href="index.html">← Back to website</a>
            <button type="button" data-go="logout">Sign out</button>
          </div>
        </aside>
        <div class="dash-body">
          <div class="dash-top">
            <button id="sideToggle" type="button" aria-label="Toggle navigation">☰</button>
            <strong id="workspaceTitle"></strong>
            <button type="button" class="dash-profile" id="profileToggle" aria-expanded="false" aria-controls="profileMenu">
              <span class="dash-avatar">${esc(u.name[0])}</span>
              <div><strong>${esc(u.name)}</strong><small>${esc(u.role)}</small></div>
              <span aria-hidden="true">⌄</span>
            </button>
            <div id="profileMenu" class="profile-menu" hidden>
              <div style="display:flex;align-items:center;gap:10px;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid var(--line)">
                <span class="dash-avatar">${esc(u.name[0])}</span>
                <div style="min-width:0">
                  <strong style="margin:0">${esc(u.name)}</strong>
                  <small style="margin:0;text-transform:capitalize">${esc(u.role)} · ${esc(u.email)}</small>
                </div>
              </div>
              <a href="#profile">My profile &amp; preferences</a>
              <a href="#dashboard">Workspace overview</a>
              <button type="button" data-go="logout" style="width:100%;margin-top:4px">Sign out</button>
            </div>
          </div>
          <div class="dash-content" id="workspaceContent"></div>
        </div>
      </div>`;

    $('#sideToggle').onclick = () => {
      const mobile = matchMedia('(max-width:900px)').matches;
      const open = root.classList.toggle(mobile ? 'side-open' : 'side-collapsed');
      $('#sideToggle').setAttribute('aria-expanded', String(mobile ? open : !open));
    };

    $('#profileToggle').onclick = () => {
      const panel = $('#profileMenu');
      panel.hidden = !panel.hidden;
      $('#profileToggle').setAttribute('aria-expanded', String(!panel.hidden));
    };
  }

  main = $('#workspaceContent');
  root.querySelectorAll('[data-view]').forEach(a => {
    const selected = a.dataset.view === v;
    a.classList.toggle('selected', selected);
    if (selected) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('#workspaceTitle').textContent = nav.find(x => x[0] === v)[1];
  root.classList.remove('side-open');
  $('#profileMenu').hidden = true;
  $('#profileToggle').setAttribute('aria-expanded', 'false');
  $('#sideToggle').setAttribute('aria-expanded', String(!matchMedia('(max-width:900px)').matches && !root.classList.contains('side-collapsed')));

  if (v === 'profile') renderProfile(u);
  else if (v === 'dashboard') renderDashboard(u);
  else if (v === 'services') renderWorkspaceServices(u.role);
  else if (v === 'tutor') renderTutor();
  else if (v === 'jobs' || v === 'documents' || v === 'examlinks') renderExtra(v);
  else renderPage();
}

function renderDashboard(u) {
  const nav = menuFor(u).filter(x => x[0] !== 'dashboard');
  const descriptions = {
    student: 'Find study materials, prepare for WAEC examinations, and ask the community or AI tutor.',
    teacher: 'Share educational PDFs and answer questions from learners across Sierra Leone.',
    farmer: 'Manage your harvest, publish fresh crop listings, and connect directly with buyers.',
    'job seeker': 'Store your CV and certificates privately and explore career opportunities.',
    citizen: 'Submit civic complaints or birth certificate requests and track status updates.',
    trader: 'Discover local produce across districts and track your purchase orders.',
    'business owner': 'Source local harvests and manage community supply orders.',
    admin: 'Review registered users, crop listings, orders, and citizen requests.'
  };
  const metrics = u.role === 'farmer'
    ? [
        ['My listings', data.crops.filter(c => c.farmer === u.id).length, 'sell'],
        ['Available listings', data.crops.filter(c => c.farmer === u.id && c.status === 'available').length, 'market'],
        ['My purchases', data.orders.length, 'orders']
      ]
    : u.role === 'citizen'
    ? [
        ['My requests', data.requests.length, 'civic'],
        ['Resolved', data.requests.filter(x => x.status === 'resolved').length, 'civic']
      ]
    : ['trader', 'business owner'].includes(u.role)
    ? [
        ['My orders', data.orders.length, 'orders'],
        ['Available crops', data.crops.filter(c => c.status === 'available').length, 'market']
      ]
    : [];

  main.innerHTML = `
    <div class="dash-heading">
      <div>
        <span class="dash-label">${esc(u.role.toUpperCase())} WORKSPACE</span>
        <h1 class="dashboard-welcome">
          <span class="welcome-frame"><span class="welcome-roll">Welcome back,</span></span>
          <span class="welcome-frame welcome-name"><span class="welcome-roll">${esc(u.name.trim().split(/\s+/)[0])}</span></span>
        </h1>
        <p>Your personal CivicTrack SL workspace</p>
      </div>
    </div>
    <div class="dash-banner">
      <div>
        <span>ONE PLATFORM · EVERYONE INCLUDED</span>
        <h2>${esc(u.role[0].toUpperCase() + u.role.slice(1))} services</h2>
        <p>${descriptions[u.role] || ''}</p>
      </div>
      <a href="#${nav[0][0]}">Get started →</a>
    </div>
    ${metrics.length ? `<div class="dash-stats">${metrics.map(([t, n, k]) => `
      <a class="dash-stat" href="#${k}">
        <span class="dash-icon">${uiIcon(k)}</span>
        <small>${t}</small>
        <strong>${n}</strong>
      </a>`).join('')}</div>` : ''}
    ${document.body.dataset.page === 'dashboard' ? popularWorkspaceServices(u.role) : ''}
    <h2 class="workspace-section-title">Your tools</h2>
    <div class="dash-tools">${nav.map(([k, t]) => `
      <a class="dash-tool" href="#${k}">
        <span class="dash-icon">${uiIcon(k)}</span>
        <div><strong>${t}</strong><small>Open tool</small></div>
        <span aria-hidden="true">→</span>
      </a>`).join('')}</div>
    ${u.role === 'farmer' ? '<h2>My crop listings</h2>' + cards(data.crops.filter(c => c.farmer === u.id))
      : u.role === 'citizen' ? '<h2>Recent requests</h2>' + records(data.requests, 'requests') : ''}
  `;
}

const external = (label, url) =>
  `<a class="external-action" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;

async function renderExtra(v) {
  if (v === 'jobs' || v === 'examlinks') {
    const links = window.CIVIC_LINKS;
    main.innerHTML = section(`
      <h1>${v === 'jobs' ? 'Job opportunities' : 'WAEC services'}</h1>
      <p class="muted">External services open in a new tab. Configure live links in <code>public/links.js</code> before production launch.</p>
      <div class="grid">${(v === 'jobs' ? links.jobs : links.exams).map(x => `
        <article class="card pad">
          <h2>${esc(x.title)}</h2>
          ${external(esc(x.button), x.url)}
        </article>`).join('')}</div>
    `);
    return;
  }

  main.innerHTML = section(`
    <h1>My career documents</h1>
    <p class="muted">Private PDF files (up to 5 MB each) stored securely in your account.</p>
    <form id="careerUpload" class="form" style="margin-bottom:24px">
      ${field('Document title', 'title')}
      ${select('Document type', 'kind', ['Resume', 'Certificate', 'Bachelor degree', 'Diploma', 'Other'])}
      <label>PDF document<input type="file" name="file" accept="application/pdf" required></label>
      <button type="submit">Upload document →</button>
    </form>
    <div id="careerList"></div>
  `);

  try {
    const d = await api('career');
    if (!$('#careerList')) return;
    $('#careerList').innerHTML = d.map(x => `
      <div class="record">
        <div class="record-head">
          <strong>${esc(x.title)}</strong>
          <span class="status">${esc(x.kind)}</span>
        </div>
        <a href="/api/career/${x.id}">Download PDF →</a>
      </div>`).join('') || empty('No documents uploaded yet.');
  } catch (e) {
    toast(e.message);
  }
}

document.addEventListener('submit', async e => {
  if (e.target.id !== 'careerUpload') return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const f = e.target;
  const b = f.querySelector('button');
  b.disabled = true;
  try {
    const v = values(f);
    if (v.file.size > 5242880) throw Error('Maximum 5 MB');
    v.content = await new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result.split(',')[1]);
      r.onerror = no;
      r.readAsDataURL(v.file);
    });
    delete v.file;
    await api('career', v);
    await renderExtra('documents');
    toast('Document saved.');
  } catch (e) {
    toast(e.message);
  } finally {
    b.disabled = false;
  }
}, true);

const tutorTurns = [];
let tutorTypeTimer = null;

function startTutorTypewriter() {
  clearTimeout(tutorTypeTimer);

  const phrases = [
    "What would you like to learn?",
    "Ask any study question...",
    "Let's break down tough topics together.",
    "Please not the Ai does not store memory"
  ];

  const typeEl = document.getElementById("tutorTypeText");
  if (!typeEl) return;

  let phraseIdx = 0;
  let charIdx = phrases[0].length;
  let isDeleting = true;

  function runTypewriter() {
    if (!document.body.contains(typeEl)) return;

    const current = phrases[phraseIdx];
    charIdx += isDeleting ? -1 : 1;
    typeEl.textContent = current.slice(0, charIdx);

    let delay = isDeleting ? 35 : 65;

    if (!isDeleting && charIdx === current.length) {
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      delay = 350;
    }

    tutorTypeTimer = setTimeout(runTypewriter, delay);
  }

  tutorTypeTimer = setTimeout(runTypewriter, 1500);
}

function renderTutor() {
  const available = data.tutorConfigured !== false;
  main.innerHTML = `
  <section class="card tutor-card" id="tutor" aria-labelledby="tutorTitle">
    <header class="tutor-heading">
      <h1 id="tutorTitle">${uiIcon('tutor', 21)} Eli AI</h1>
      <button class="btn-soft" type="button" id="newTutorChat" hidden>New chat</button>
    </header>
    <div class="tutor-thread" id="tutorThread" tabindex="0" role="region" aria-label="Chat thread">
      <div class="tutor-empty" id="tutorEmpty">
        <span class="tutor-icon">${uiIcon('tutor', 27)}</span>
        <h2 class="welcome-text">
          <span id="tutorTypeText">What would you like to learn?</span><span class="type-cursor" aria-hidden="true">|</span>
        </h2>
        <p>${available ? 'Ask a question or start with an example.' : 'The AI tutor is unavailable. Ask the site administrator to set it up.'}</p>
        ${available ? `<div class="tutor-prompts" role="group" aria-label="Example questions">
          <button type="button" class="btn-soft" data-tutor-prompt="Explain how to add fractions with different denominators.">Explain fractions</button>
          <button type="button" class="btn-soft" data-tutor-prompt="Explain photosynthesis with a simple example.">Explain photosynthesis</button>
          <button type="button" class="btn-soft" data-tutor-prompt="Help me plan an English essay with an introduction, body, and conclusion.">Plan an essay</button>
        </div>` : ''}
      </div>
      <div class="tutor-messages" id="tutorMessages" role="log" aria-label="Tutor conversation"></div>
      <p class="tutor-status" id="tutorStatus" role="status" hidden></p>
    </div>
    <form class="tutor-composer" id="tutorForm">
      <fieldset ${available ? '' : 'disabled'}>
        <textarea id="tutorQuestion" name="question" rows="2" maxlength="4000" required
          aria-label="Your question" placeholder="Ask CivicTrack AI tutor…" aria-describedby="tutorNote"></textarea>
        <button type="submit" id="tutorSend">Send</button>
      </fieldset>
      <p class="tutor-note" id="tutorNote">Messages go to CivicTrack SL. Avoid personal details and verify answers with your study materials.</p>
    </form>
  </section>`;

  $('#tutorForm').onsubmit = submitTutorQuestion;
  $('#tutorQuestion').onkeydown = event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!$('#tutorSend').disabled) event.currentTarget.form.requestSubmit();
  };
  $('#newTutorChat').onclick = () => {
    tutorTurns.length = 0;
    $('#tutorForm').reset();
    renderTutorMessages();
    $('#tutorQuestion').focus();
  };

  renderTutorMessages();
  startTutorTypewriter();
}


function renderTutorMessages() {
  const thread = $('#tutorThread');
  if (!thread) return;
  const lastTurn = tutorTurns.at(-1);
  const waiting = Boolean(lastTurn && !lastTurn.answer && !lastTurn.error);
  $('#tutorEmpty').hidden = tutorTurns.length !== 0;
  const reset = $('#newTutorChat');
  reset.hidden = tutorTurns.length === 0;
  reset.disabled = waiting;
  $('#tutorSend').disabled = waiting;

  $('#tutorMessages').innerHTML = tutorTurns.map(turn => `
    <article class="tutor-message tutor-message-user">
      <strong>You</strong>
      <p>${esc(turn.question)}</p>
    </article>
    ${turn.answer || turn.error ? `<article class="tutor-message tutor-message-reply">
      <strong>Eli Ai</strong>
      <p>${esc(turn.answer || turn.error)}</p>
    </article>` : ''}
  `).join('');

  const status = $('#tutorStatus');
  status.hidden = !waiting;
  status.textContent = waiting ? 'Thinking…' : '';
  thread.scrollTop = thread.scrollHeight;
}

async function submitTutorQuestion(event) {
  event.preventDefault();
  event.stopPropagation();
  const questionField = event.currentTarget.elements.question;
  const question = questionField.value.trim();
  if (!question || $('#tutorSend').disabled) return;

  const lastTurn = tutorTurns.at(-1);
  if (lastTurn?.error && lastTurn.question === question) tutorTurns.pop();
  const history = tutorTurns.filter(turn => turn.answer).slice(-6).map(turn => ({
    question: turn.question,
    answer: turn.answer.slice(0, 4000)
  }));
  const turn = { question };
  tutorTurns.push(turn);
  questionField.value = '';
  renderTutorMessages();
  questionField.focus();

  try {
    const result = await api('tutor', { question, history });
    turn.answer = result.answer;
  } catch (error) {
    turn.error = error.message || 'The tutor could not reply. Try sending your question again.';
    const activeQuestion = $('#tutorQuestion');
    if (activeQuestion && !activeQuestion.value) activeQuestion.value = question;
  } finally {
    renderTutorMessages();
  }
}

async function renderLearning() {
  main.innerHTML = hero('Education', 'Learning centre', 'Find study resources, share knowledge, and ask questions.') +
    section('<div id="learn">Loading...</div>');
  try {
    const d = await api('learning');
    if (!$('#learn')) return;
    $('#learn').innerHTML = `
      <div class="learn-layout">
        <aside class="card pad">
          <h2>Study tools</h2>
          <a href="#" data-jump="library">Digital library / WAEC</a>
          <a href="#" data-jump="upload">Share a PDF</a>
          <a href="#" data-jump="community">Community Q&amp;A</a>
          <a href="dashboard.html#tutor">AI tutor</a>
        </aside>
        <div>
          <section class="card pad" id="library">
            <h2>Digital library</h2>
            <div class="learn-filters">
              <input id="lsearch" placeholder="Search title, subject or year" aria-label="Search resources">
              <select id="lkind"><option>All</option><option>WAEC paper</option><option>Book</option><option>Notes</option></select>
              <label><input type="checkbox" id="lsaved"> Saved only</label>
            </div>
            <div id="resources"></div>
          </section>
          <section class="card pad" id="upload">
            <h2>Share learning materials</h2>
            <form data-learn="upload">
              ${field('Title', 'title')}
              ${field('Subject', 'subject')}
              ${select('Resource type', 'kind', ['Book', 'WAEC paper', 'Notes'])}
              <label>Year<input name="year" maxlength="4"></label>
              <label>PDF (5 MB maximum)<input type="file" name="file" accept="application/pdf" required></label>
              <label><input type="checkbox" name="permission" required> I have permission to share this file.</label>
              <button type="submit">Upload PDF →</button>
            </form>
          </section>
          <section class="card pad" id="community">
            <h2>Community questions</h2>
            <form data-learn="question">${area('Ask a question', 'body')}<button type="submit">Post question →</button></form>
            ${d.questions.map(q => `
              <article class="record">
                <strong>${esc(q.name)}</strong>
                <p>${esc(q.body)}</p>
                ${d.answers.filter(a => a.question === q.id).map(a => `<p class="muted"><strong>${esc(a.name)}:</strong> ${esc(a.body)}</p>`).join('')}
                <form data-learn="answer"><input type="hidden" name="id" value="${q.id}">${field('Your answer', 'body')}<button type="submit">Reply</button></form>
              </article>`).join('')}
          </section>
        </div>
      </div>`;

    const filter = () => {
      $('#resources').innerHTML = d.resources
        .filter(r =>
          `${r.title} ${r.subject} ${r.year}`.toLowerCase().includes($('#lsearch').value.toLowerCase()) &&
          ($('#lkind').value === 'All' || r.kind === $('#lkind').value) &&
          (!$('#lsaved').checked || d.bookmarks.some(b => b.resource === r.id))
        )
        .map(r => `
          <article class="record">
            <div class="record-head">
              <strong>${esc(r.title)}</strong>
              <span class="status">${esc(r.kind)}</span>
            </div>
            <p class="muted">${esc(r.subject)} · ${esc(r.year)}</p>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
              <a class="btn-soft btn" href="/api/resource/${r.id}">Download PDF</a>
              <button type="button" class="btn-soft" data-bookmark="${r.id}">${d.bookmarks.some(b => b.resource === r.id) ? 'Saved ✓' : 'Save'}</button>
            </div>
          </article>`).join('') || empty('No matching resources. Upload an authorized PDF to get started.');
    };
    $('#lsearch').oninput = filter;
    $('#lkind').onchange = filter;
    $('#lsaved').onchange = filter;
    filter();
  } catch (e) {
    if ($('#learn')) $('#learn').textContent = e.message;
  }
}

document.addEventListener('submit', async e => {
  const f = e.target;
  if (!f.dataset.learn) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const b = f.querySelector('button[type="submit"]');
  if (b.disabled) return;
  b.disabled = true;
  try {
    const v = values(f);
    const action = f.dataset.learn;
    if (action === 'upload') {
      if (v.file.size > 5 * 1024 * 1024) throw Error('File too large');
      v.content = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result.split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(v.file);
      });
      delete v.file;
      v.permission = true;
    }
    if (v.id) v.id = Number(v.id);
    await api('learning', { ...v, action });
    await renderLearning();
    toast('Saved successfully.');
  } catch (e) {
    toast(e.message);
  } finally {
    b.disabled = false;
  }
}, true);

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-bookmark],[data-jump],[data-tutor-prompt]');
  if (!b) return;
  e.preventDefault();
  if (b.dataset.tutorPrompt) {
    const question = $('#tutorQuestion');
    question.value = b.dataset.tutorPrompt;
    question.focus();
    return;
  }
  if (b.dataset.jump) {
    document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  try {
    await api('learning', { action: 'bookmark', id: Number(b.dataset.bookmark) });
    await renderLearning();
  } catch (e) {
    toast(e.message);
  }
});

/* Accessibility & Voice Dock */
const access = document.createElement('div');
access.className = 'access-tools';
access.innerHTML = `
  <div id="accessPanel" hidden>
    <div class="access-panel-head">
      <strong>Accessibility &amp; Voice</strong>
      <small>INCLUSIVE TOOLS</small>
    </div>
    <button type="button" id="readPage"><span>Read page aloud</span>${uiIcon('voice')}</button>
    <button type="button" id="stopRead"><span>Stop reading</span><span>■</span></button>
    <button type="button" id="largeText"><span>Large text</span><span>Aa+</span></button>
    <button type="button" id="contrast"><span>High contrast</span><span>◐</span></button>
    <button type="button" id="simple"><span>Simple mode</span><span>✦</span></button>
    <button type="button" id="dictate"><span>Dictate into field</span><span>🎙</span></button>
  </div>
  <div class="access-actions">
    <button type="button" id="voicePlayback" hidden></button>
    <button type="button" id="accessToggle" aria-expanded="false">${uiIcon('voice')}<span>Accessibility</span></button>
  </div>
`;
document.body.append(access);

$('#accessToggle').onclick = () => {
  const p = $('#accessPanel');
  p.hidden = !p.hidden;
  $('#accessToggle').setAttribute('aria-expanded', String(!p.hidden));
};

for (const [id, cls] of [['largeText', 'large-text'], ['contrast', 'high-contrast'], ['simple', 'simple-mode']]) {
  document.body.classList.toggle(cls, localStorage.getItem(cls) === 'true');
  $('#' + id).setAttribute('aria-pressed', String(document.body.classList.contains(cls)));
  $('#' + id).onclick = () => {
    const on = document.body.classList.toggle(cls);
    localStorage.setItem(cls, String(on));
    $('#' + id).setAttribute('aria-pressed', String(on));
    document.querySelectorAll(`[data-access-sync="${id}"]`).forEach(btnEl => {
      btnEl.setAttribute('aria-pressed', String(on));
      if (btnEl.classList.contains('profile-pref-btn')) btnEl.textContent = on ? 'Enabled' : 'Off';
    });
  };
}

let lastField;
document.addEventListener('focusin', e => {
  if (e.target.matches('textarea,input[type=text],input:not([type])')) lastField = e.target;
});

$('#dictate').onclick = () => {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R || !lastField?.isConnected) return toast('Select a text field first; speech support depends on your browser.');
  const r = new R();
  r.lang = 'en';
  r.onresult = e => {
    lastField.value += ' ' + e.results[0][0].transcript;
    lastField.dispatchEvent(new Event('input', { bubbles: true }));
  };
  r.onerror = () => toast('Speech recognition unavailable');
  r.start();
};

const voiceSelect = document.createElement('select');
voiceSelect.setAttribute('aria-label', 'Reading voice');
$('#accessPanel').append(voiceSelect);

function voices() {
  if (!window.speechSynthesis) return;
  const list = speechSynthesis.getVoices();
  if (!list.length) {
    voiceSelect.replaceChildren(new Option('Default browser voice', ''));
    return;
  }
  voiceSelect.replaceChildren(...list.map(v => new Option(v.name + ' (' + v.lang + ')', v.voiceURI)));
  const preferred = list.find(v => /en/i.test(v.lang) && /natural|neural|premium|google/i.test(v.name)) ||
    list.find(v => v.lang.startsWith('en'));
  voiceSelect.value = localStorage.getItem('voice') || preferred?.voiceURI || '';
}

if (window.speechSynthesis) {
  voices();
  speechSynthesis.addEventListener('voiceschanged', voices);
}

voiceSelect.onchange = () => localStorage.setItem('voice', voiceSelect.value);

async function localRead(text, signal) {
  if (!window.speechSynthesis) throw Error('Device speech is unavailable.');
  const chunks = (text.match(/[^.!?\n]+[.!?]?/g) || []).map(chunk => chunk.trim()).filter(Boolean);
  for (const chunk of chunks) {
    if (signal.aborted) return;
    const u = new SpeechSynthesisUtterance(chunk);
    u.voice = speechSynthesis.getVoices().find(v => v.voiceURI === voiceSelect.value) || null;
    u.lang = u.voice?.lang || 'en-GB';
    u.rate = 0.92;
    u.pitch = 1;
    await new Promise((resolve, reject) => {
      const finish = () => {
        signal.removeEventListener('abort', finish);
        resolve();
      };
      u.onend = finish;
      u.onerror = event => {
        signal.removeEventListener('abort', finish);
        const name = event.error === 'not-allowed' ? 'NotAllowedError' : 'OperationError';
        reject(new DOMException('Device voice could not read this page.', name));
      };
      signal.addEventListener('abort', finish, { once: true });
      speechSynthesis.speak(u);
    });
  }
}

const syncSize = () => {
  document.documentElement.style.fontSize = document.body.classList.contains('large-text') ? '120%' : '100%';
};
syncSize();
$('#largeText').addEventListener('click', syncSize);

let activeAudio = null;
let voiceRequest = null;
let voiceObjectUrl = null;
const playbackButton = $('#voicePlayback');

const voiceMode = document.createElement('select');
voiceMode.setAttribute('aria-label', 'Voice engine');
voiceMode.innerHTML = '<option value="local">Device voice (offline when available)</option><option value="custom">Custom natural voice (online)</option>';
voiceMode.value = localStorage.getItem('voice-engine') || 'local';
$('#accessPanel').insertBefore(voiceMode, $('#readPage'));
voiceMode.onchange = () => {
  stopVoice();
  localStorage.setItem('voice-engine', voiceMode.value);
};

function stopVoice() {
  voiceRequest?.abort();
  voiceRequest = null;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
  if (voiceObjectUrl) {
    URL.revokeObjectURL(voiceObjectUrl);
    voiceObjectUrl = null;
  }
  window.speechSynthesis?.cancel();
  if (document.activeElement === playbackButton) $('#accessToggle').focus();
  playbackButton.hidden = true;
}

$('#stopRead').onclick = stopVoice;

async function customRead(text, signal) {
  const r = await fetch('/api/voice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: text.slice(0, 1200) }),
    signal
  });
  if (!r.ok) {
    const j = await r.json().catch(() => null);
    throw Error(j?.message || 'Custom voice unavailable.');
  }
  const blob = await r.blob();
  if (signal.aborted) return;
  voiceObjectUrl = URL.createObjectURL(blob);
  activeAudio = new Audio(voiceObjectUrl);
  const audio = activeAudio;
  await new Promise((resolve, reject) => {
    audio.onended = resolve;
    audio.onerror = () => reject(Error('Custom voice audio could not play.'));
    signal.addEventListener('abort', resolve, { once: true });
    audio.play().catch(reject);
  });
}

function showPlaybackButton(label, action) {
  playbackButton.textContent = label;
  playbackButton.onclick = action;
  playbackButton.hidden = false;
}

async function readVoice(text, engine = voiceMode.value, automatic = false) {
  const keepFocus = document.activeElement === playbackButton;
  stopVoice();
  if (!text.trim()) return;
  const controller = new AbortController();
  voiceRequest = controller;
  showPlaybackButton('Stop reading', stopVoice);
  if (keepFocus) playbackButton.focus();
  try {
    const read = engine === 'custom' ? customRead : localRead;
    await read(text, controller.signal);
    if (voiceRequest === controller) stopVoice();
  } catch (error) {
    if (voiceRequest !== controller) return;
    stopVoice();
    if (error.name === 'NotAllowedError') {
      showPlaybackButton('Start reading', () => readVoice(text, engine));
    } else if (automatic && engine === 'custom') {
      readVoice(text, 'local', true);
    } else {
      toast(error.message);
    }
  }
}

function startHomeReading() {
  if (document.body.dataset.page !== 'home' || sessionStorage.getItem('home-reading-started')) return;
  const intro = main.querySelector('.hero-lead')?.textContent;
  if (!intro) return;
  sessionStorage.setItem('home-reading-started', 'true');
  readVoice('Welcome to CivicTrack Sierra Leone. ' + intro, voiceMode.value, true);
}

$('#readPage').onclick = () => readVoice(main.innerText);

const sample = document.createElement('button');
sample.type = 'button';
sample.textContent = 'Preview custom voice';
sample.onclick = () => readVoice('Welcome to CivicTrack Sierra Leone. One platform, everyone included. How can we help you today?', 'custom');
$('#accessPanel').append(sample);
window.addEventListener('hashchange', stopVoice);
window.addEventListener('pagehide', stopVoice);

function renderProfile(u) {
  const nav = menuFor(u).filter(x => !['dashboard', 'profile'].includes(x[0]));
  const myCrops = data.crops.filter(c => c.farmer === u.id).length;
  const myOrders = data.orders.length;
  const myRequests = data.requests.length;
  const memberCode = 'CT-SL-' + String(u.id).padStart(4, '0');
  const prefs = [
    ['largeText', 'Large text', 'Scale interface typography for easier reading.', 'large-text'],
    ['contrast', 'High contrast', 'Crisp black borders and maximum legibility.', 'high-contrast'],
    ['simple', 'Simple mode', 'Hide decorative photos and animations.', 'simple-mode']
  ];

  main.innerHTML = `
    <div class="dash-heading">
      <div><span class="dash-label">ACCOUNT &amp; PREFERENCES</span><h1>My profile</h1><p>Manage your CivicTrack SL identity, workspace tools, and reading preferences.</p></div>
    </div>

    <section class="profile-hero-card">
      <div class="profile-cover"></div>
      <div class="profile-hero-body">
        <div class="profile-identity">
          <span class="profile-avatar-lg">${esc(u.name[0])}</span>
          <div class="profile-title-wrap">
            <h2>${esc(u.name)}</h2>
            <div class="profile-badges">
              <span class="profile-role-pill">${uiIcon(u.role === 'farmer' ? 'sell' : u.role === 'student' || u.role === 'teacher' ? 'learning' : u.role === 'job seeker' ? 'jobs' : 'profile', 14)} ${esc(u.role)}</span>
              <span class="profile-id-pill">${memberCode}</span>
              <span class="status" data-status="active">Active session</span>
            </div>
          </div>
        </div>
        <div class="profile-hero-actions">
          <a class="public-button" href="#dashboard" style="margin:0">← Workspace overview</a>
          <button type="button" class="btn-soft" data-go="logout">Sign out</button>
        </div>
      </div>
    </section>

    <div class="profile-grid">
      <div class="info-stack">
        <section class="card profile-card">
          <span class="kicker">Identity Details</span>
          <h3 style="margin:6px 0 12px">Registered account</h3>
          <dl>
            <dt>Full name</dt><dd>${esc(u.name)}</dd>
            <dt>Email address</dt><dd>${esc(u.email)}</dd>
            <dt>Account role</dt><dd style="text-transform:capitalize">${esc(u.role)}</dd>
            <dt>Member ID</dt><dd class="mono">${memberCode}</dd>
          </dl>
        </section>

        <section class="card profile-card">
          <span class="kicker">Workspace Access</span>
          <h3 style="margin:6px 0 4px">Unlocked tools for your role</h3>
          <p class="muted" style="margin:0">Jump directly into any tool enabled for your <strong style="text-transform:capitalize">${esc(u.role)}</strong> profile.</p>
          <div class="profile-cap-list">
            ${nav.map(([k, t]) => `
              <a class="profile-cap-link" href="#${k}">
                <span class="dash-icon" style="width:34px;height:34px;border-radius:10px">${uiIcon(k, 17)}</span>
                <span>${esc(t)}</span>
              </a>`).join('')}
          </div>
        </section>
      </div>

      <div class="info-stack">
        <section class="card profile-card">
          <span class="kicker">Activity Snapshot</span>
          <h3 style="margin:6px 0 4px">Your portal records</h3>
          <p class="muted" style="margin:0">Live counts from your CivicTrack SL account.</p>
          <div class="profile-mini-stats">
            <div class="profile-mini-stat"><strong>${myCrops}</strong><span>My crop listings</span></div>
            <div class="profile-mini-stat"><strong>${myOrders}</strong><span>Orders placed</span></div>
            <div class="profile-mini-stat"><strong>${myRequests}</strong><span>Civic requests</span></div>
          </div>
        </section>

        <section class="card profile-card">
          <span class="kicker">Inclusive Experience</span>
          <h3 style="margin:6px 0 4px">Display &amp; reading preferences</h3>
          <p class="muted" style="margin:0">Saved locally on this device and synced with the Accessibility dock.</p>
          <div class="profile-prefs">
            ${prefs.map(([id, title, desc, cls]) => {
              const on = document.body.classList.contains(cls);
              return `
                <div class="profile-pref-row">
                  <div><strong>${title}</strong><small>${desc}</small></div>
                  <button type="button" class="profile-pref-btn" data-trigger-access="${id}" data-access-sync="${id}" aria-pressed="${on}">${on ? 'Enabled' : 'Off'}</button>
                </div>`;
            }).join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}

document.addEventListener('click', e => {
  const panel = $('#profileMenu');
  if (panel && !e.target.closest('#profileMenu,#profileToggle')) {
    panel.hidden = true;
    $('#profileToggle')?.setAttribute('aria-expanded', 'false');
  }
  if (e.target.closest('.dash-side a') && root.classList.contains('side-open')) {
    root.classList.remove('side-open');
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const panel = $('#profileMenu');
    if (panel && !panel.hidden) {
      panel.hidden = true;
      $('#profileToggle')?.setAttribute('aria-expanded', 'false');
      $('#profileToggle')?.focus();
    }
    root.classList.remove('side-open');
  }
});
