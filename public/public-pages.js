/* CivicTrack SL — Public Pages & Editorial Bento Experience (V14) */
const publicServices = [
  ['sell', 'Farming & Crop Market', 'Buy fresh local produce directly from farmers across Sierra Leone or list your own harvest.', 'market.html', 'Marketplace', 'wide', 'market-hero.png'],
  ['learning', 'Education & WAEC', 'Access authorized PDFs, WAEC past questions, community Q&A, and AI study guidance.', 'learning.html', 'Education', 'wide', 'education-hero.jpg'],
  ['civic', 'Citizen Services', 'Submit community complaints or birth certificate requests and track status updates.', 'civic.html', 'Civic Desk', '', ''],
  ['jobs', 'Jobs & Careers', 'Organize your CV and academic certificates privately and browse employment portals.', 'jobs.html', 'Careers', '', ''],
  ['voice', 'Voice & Accessibility', 'Read pages aloud with device or natural AI voices, dictate text, and switch contrast modes.', 'accessibility.html', 'Inclusive UI', '', ''],
  ['contact', 'Community Support', 'Send feedback or reach the CivicTrack SL desk from any district.', 'contact.html', 'Help Desk', '', '']
];

const iconTone = {
  sell: '',
  learning: 'slate',
  civic: 'terracotta',
  jobs: 'slate',
  voice: 'gold',
  contact: ''
};

const roleJourneys = {
  citizens: [
    ['01', 'Choose your service', 'Select a community complaint or birth certificate request right from your Citizen Services portal.'],
    ['02', 'Submit in minutes', 'Fill out a clear, guided form with built-in voice dictation and large-text support if needed.'],
    ['03', 'Track every update', 'Follow real-time progress markers (Submitted, Under Review, Ready, Resolved) in your private workspace.']
  ],
  farmers: [
    ['01', 'Register as a farmer', 'Create a free farmer account in seconds and unlock your dedicated harvest workspace.'],
    ['02', 'Publish your produce', 'Upload crop photos, set your unit pricing in SLE, and list your farm district and stock.'],
    ['03', 'Connect with buyers', 'Traders, families, and businesses discover your harvest immediately in the Crop Marketplace.']
  ],
  students: [
    ['01', 'Open Learning Centre', 'Filter authorized textbooks, lecture notes, and WAEC resources by subject or year.'],
    ['02', 'Save & collaborate', 'Bookmark key PDFs, post academic questions, and help classmates with peer answers.'],
    ['03', 'Ask the AI tutor', 'Get patient, step-by-step study explanations alongside community guidance.']
  ],
  seekers: [
    ['01', 'Store private PDFs', 'Keep your CV, diplomas, and certificates organized securely inside your Job Seeker vault.'],
    ['02', 'Explore opportunities', 'Launch configured employment and examination portals from one clean career hub.'],
    ['03', 'Stay accessible anywhere', 'Switch to Simple Mode or Read Aloud whenever reviewing applications on mobile or desktop.']
  ]
};

const publicCard = ([icon, title, desc, url]) => `
  <a class="public-card" href="${url}">
    <span class="public-icon ${iconTone[icon] || ''}">${uiIcon(icon)}</span>
    <h3>${title}</h3>
    <p>${desc}</p>
    <span class="bento-link" aria-hidden="true">Explore service →</span>
  </a>`;

const publicGrid = items => `<div class="public-grid">${items.map(publicCard).join('')}</div>`;

const publicIntro = (title, desc, icon, photo = '') => `
  <div class="public-crumb"><a href="index.html">Home</a> <span>/</span> <span>${title}</span></div>
  <section class="public-intro">
    <div>
      <span class="kicker">CivicTrack SL · Sierra Leone</span>
      <h1>${title}</h1>
      <p>${desc}</p>
    </div>
    <div class="public-art">
      ${photo ? `<img src="${photo}" alt="${esc(title)}">` : uiIcon(icon)}
    </div>
  </section>`;

function publicAction(label, view) {
  return data.user
    ? `<a class="public-button" href="dashboard.html#${view}">${label} →</a>`
    : `<button type="button" data-auth="login">${label} →</button>`;
}

function renderJourneySteps(key) {
  const steps = roleJourneys[key] || roleJourneys.citizens;
  return steps.map(([num, title, copy]) => `
    <article class="journey-step">
      <span class="journey-num">${num}</span>
      <h3>${title}</h3>
      <p>${copy}</p>
    </article>`).join('');
}

const originalRenderPage = renderPage;
renderPage = function () {
  const v = document.body.dataset.page;
  if (document.body.classList.contains('workspace-mode') ||
      !['home', 'about', 'services', 'learning', 'jobs', 'civic', 'accessibility'].includes(v)) {
    return originalRenderPage();
  }

  document.body.classList.add('public-design');
  const nav = [
    ['index', 'Home'],
    ['about', 'About'],
    ['services', 'Services'],
    ['market', 'Crop Market'],
    ['learning', 'Education'],
    ['jobs', 'Jobs'],
    ['civic', 'Citizen Services'],
    ['contact', 'Contact']
  ];
  $('#nav').innerHTML = nav.map(([id, label]) => {
    const active = id === (v === 'home' ? 'index' : v);
    return `<a href="${id}.html" ${active ? 'aria-current="page" class="active"' : ''}>${label}</a>`;
  }).join('');
  $('#account').textContent = data.user ? 'Workspace' : 'Sign in';

  const availableCrops = data.crops.filter(c => c.status === 'available');
  let html = '';

  if (v === 'home') {
    html = `
      <section class="hero-editorial">
        <div>
          <span class="hero-pill"><span class="hero-pill-dot"></span>Sierra Leone Digital Commons · 16 Districts</span>
          <h1 class="welcome-text">One platform.<br>Everyone <em>included.</em></h1>
          <p class="hero-lead">Access education, WAEC study resources, civic requests, job tools, and local farm produce through one inclusive digital home built for Sierra Leone.</p>
          <div class="hero-actions">
            <button type="button" class="gold" ${data.user ? 'data-go="dashboard"' : 'data-auth="register"'}>
              ${data.user ? 'Open my workspace →' : 'Create free account →'}
            </button>
            <a class="public-outline" href="market.html">Browse crop market</a>
          </div>
          <div class="hero-trust">
            <span>${uiIcon('voice')} Voice read-aloud built in</span>
            <span>${uiIcon('check')} Direct farmer-to-buyer</span>
            <span>${uiIcon('learning')} WAEC &amp; career vault</span>
          </div>
        </div>

        <div class="hero-showcase">
          <div class="hero-photo-frame">
            <img src="civic-hub-hero.jpg" alt="Community members collaborating with digital services in Freetown">
            <div class="hero-photo-caption">
              <span>Freetown · Bo · Kenema · Makeni</span>
              <strong>ALL SERVICES LIVE</strong>
            </div>
          </div>
          <div class="hero-gateway-grid">
            ${[
              ['learning', 'Education & WAEC', 'PDF library & Q&A', 'learning.html'],
              ['market', 'Crop Market', 'Direct local harvests', 'market.html'],
              ['civic', 'Citizen Services', 'Requests & tracking', 'civic.html'],
              ['jobs', 'Jobs & Careers', 'CVs & job links', 'jobs.html']
            ].map(([icon, title, sub, url]) => `
              <a class="hero-gateway-tile" href="${url}">
                <span class="hero-gateway-icon">${uiIcon(icon)}</span>
                <div><strong>${title}</strong><small>${sub}</small></div>
              </a>`).join('')}
          </div>
        </div>
      </section>

      <section class="district-strip" aria-label="Platform highlights">
        <div class="district-stat">
          <span class="public-icon">${uiIcon('pin')}</span>
          <div><strong>16 Districts</strong><span>Built for nationwide access</span></div>
        </div>
        <div class="district-stat">
          <span class="public-icon gold">${uiIcon('profile')}</span>
          <div><strong>7 Roles</strong><span>Citizens, farmers, students &amp; more</span></div>
        </div>
        <div class="district-stat">
          <span class="public-icon slate">${uiIcon('market')}</span>
          <div><strong>${availableCrops.length} Active</strong><span>Live local crop listings</span></div>
        </div>
        <div class="district-stat">
          <span class="public-icon terracotta">${uiIcon('voice')}</span>
          <div><strong>Voice Ready</strong><span>Read aloud &amp; speech dictation</span></div>
        </div>
      </section>


      <section class="public-block">
        <div class="section-heading">
          <div>
            <span class="kicker">Explore the platform</span>
            <h2>Six services, one common ground</h2>
            <p class="muted">Every essential community tool designed with clear typography, low-friction forms, and role-aware workspaces.</p>
          </div>
          <a class="public-button" href="services.html">View all services →</a>
        </div>
        <div class="bento-grid">
          ${publicServices.map(([icon, title, desc, url, tag, span, photo]) => `
            <a class="bento-card ${span} ${photo ? 'featured' : ''}" href="${url}">
              <div class="bento-top">
                <span class="public-icon ${iconTone[icon] || ''}">${uiIcon(icon)}</span>
                <span class="bento-tag">${tag}</span>
              </div>
              <h3>${title}</h3>
              <p>${desc}</p>
              ${photo ? `<div class="bento-thumb"><img src="${photo}" alt="${esc(title)}"></div>` : ''}
              <span class="bento-link">Open ${title.toLowerCase()} →</span>
            </a>`).join('')}
        </div>
      </section>

      <section class="journey-band" aria-label="How CivicTrack works">
        <div class="journey-header">
          <div>
            <span class="kicker">Tailored workflows</span>
            <h2 style="font-family:var(--font-serif);margin:6px 0 4px">How CivicTrack works for you</h2>
            <p class="muted" style="margin:0">Switch roles to see how your experience adapts.</p>
          </div>
          <div class="journey-tabs" role="tablist">
            <button type="button" class="journey-tab active" data-journey="citizens">Citizens</button>
            <button type="button" class="journey-tab" data-journey="farmers">Farmers</button>
            <button type="button" class="journey-tab" data-journey="students">Students &amp; Teachers</button>
            <button type="button" class="journey-tab" data-journey="seekers">Job Seekers</button>
          </div>
        </div>
        <div class="journey-steps" id="journeySteps">${renderJourneySteps('citizens')}</div>
      </section>

      <section class="market-spotlight">
        <div class="market-heading">
          <div>
            <span class="kicker">Local Marketplace</span>
            <h2>Fresh from our communities</h2>
            <p class="muted">Browse verified harvests uploaded directly by farmers across Sierra Leone — rice, cassava, okra, plantains, peppers, and more.</p>
          </div>
          <img src="market-hero.png" alt="Fresh Sierra Leone agricultural produce overlooking the coast">
        </div>
        ${cards(availableCrops.slice(0, 4))}
        <div style="margin-top:22px;display:flex;gap:12px;flex-wrap:wrap">
          <a class="public-button" href="market.html">Browse full marketplace →</a>
          ${!data.user ? '<button type="button" class="btn-soft" data-auth="register">Register as a farmer</button>' : ''}
        </div>
      </section>

      <section class="access-spotlight">
        <div>
          <span class="kicker" style="color:var(--gold-bright)">Inclusive by Design</span>
          <h2>Accessibility &amp; voice built into every page</h2>
          <p>Switch on large text, high contrast, simple mode, speech dictation, or listen to any page read aloud with device or natural voices.</p>
          <a class="public-outline" href="accessibility.html" style="margin-top:8px">Explore accessibility guide →</a>
        </div>
        <div class="access-chip-grid">
          <button type="button" class="access-chip" data-trigger-access="readPage">${uiIcon('voice')} Read page aloud</button>
          <button type="button" class="access-chip" data-trigger-access="largeText">Aa+ Toggle large text</button>
          <button type="button" class="access-chip" data-trigger-access="contrast">◐ High contrast mode</button>
          <button type="button" class="access-chip" data-trigger-access="simple">✦ Simple reading mode</button>
        </div>
      </section>
    `;
  } else if (v === 'about') {
    html = publicIntro('About CivicTrack SL', 'A people-centred digital commons connecting communities across Sierra Leone with education, livelihoods, and civic services.', 'civic', 'civic-hub-hero.jpg') + `
      <div class="public-grid two" style="margin-bottom:24px">
        <article class="public-card">
          <span class="public-icon">${uiIcon('dashboard')}</span>
          <h2>Our mission</h2>
          <p>Remove friction from everyday public and economic life — making it effortless to request documents, study for WAEC, store credentials, and trade farm produce.</p>
          <a class="public-button" href="services.html">Explore services →</a>
        </article>
        <article class="public-card">
          <span class="public-icon gold">${uiIcon('profile')}</span>
          <h2>Our vision</h2>
          <p>A digitally connected Sierra Leone where every citizen, farmer, student, and trader — regardless of vision, literacy, or device — participates equally.</p>
          <a class="public-button" href="accessibility.html">See accessibility tools →</a>
        </article>
      </div>
      <section class="public-block" style="padding-top:12px">
        <span class="kicker">Core Principles</span>
        <h2 style="font-family:var(--font-serif);margin:6px 0 18px">What guides CivicTrack SL</h2>
        <div class="public-values">
          <div class="public-value-card"><strong>Inclusion</strong><p>Designed around real community roles from rural farmers to urban students.</p></div>
          <div class="public-value-card"><strong>Accessibility</strong><p>Voice read-aloud, dictation, high contrast, and simple mode on every screen.</p></div>
          <div class="public-value-card"><strong>Opportunity</strong><p>Direct farm-to-buyer commerce and centralized career &amp; exam readiness.</p></div>
          <div class="public-value-card"><strong>Transparency</strong><p>Clear reference IDs and step-by-step status tracking for every request and order.</p></div>
        </div>
      </section>
    `;
  } else if (v === 'services') {
    html = publicIntro('Our services', 'Find public services and tools for learning, livelihoods, and community support.', 'dashboard', 'market-hero.png') +
      `
        <section class="public-block platform-resources" id="platform-resources" aria-labelledby="platformResourcesTitle">
          <div class="section-heading"><h2 id="platformResourcesTitle">CivicTrack resources</h2></div>
          ${publicGrid(publicServices)}
        </section>`;
  } else if (v === 'learning') {
    html = publicIntro('Education & WAEC', 'Learn, prepare, and collaborate with authorized PDFs, WAEC resources, community Q&A, and AI study help.', 'learning', 'education-hero.jpg') + `
      <div class="public-grid">
        ${[
          ['Digital library', 'Read, bookmark, and share authorized textbooks and study notes in PDF format.', 'learning', 'Open learning centre'],
          ['WAEC past questions', 'Search examination papers and revision guides filtered by subject and year.', 'learning', 'Open learning centre'],
          ['AI study assistant', 'Ask concept questions anytime and learn alongside community Q&A threads.', 'tutor', 'Open AI tutor']
        ].map(([t, d, view, action]) => `
          <article class="public-card">
            <span class="public-icon slate">${uiIcon('learning')}</span>
            <h3>${t}</h3>
            <p>${d}</p>
            ${publicAction(action, view)}
          </article>`).join('')}
        ${window.CIVIC_LINKS.exams.map(x => `
          <article class="public-card">
            <span class="public-icon gold">${uiIcon('examlinks')}</span>
            <h3>${esc(x.title)}</h3>
            <p>External examination link — configurable in <code>public/links.js</code>.</p>
            ${external(esc(x.button), x.url)}
          </article>`).join('')}
      </div>
    `;
  } else if (v === 'jobs') {
    html = publicIntro('Jobs & Careers', 'Discover employment opportunities and keep your CV, certificates, and diplomas organized in one private vault.', 'jobs', 'education-hero.jpg') + `
      <div class="public-grid two">
        <article class="public-card">
          <span class="public-icon slate">${uiIcon('jobs')}</span>
          <h2>Find opportunities</h2>
          <p>Browse configured Sierra Leone and regional employment portals.</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin:8px 0">
            ${window.CIVIC_LINKS.jobs.map(x => external(esc(x.button), x.url)).join('')}
          </div>
          <p class="muted" style="font-size:.82rem">Demo links until configured in <code>public/links.js</code>.</p>
        </article>
        <article class="public-card">
          <span class="public-icon">${uiIcon('documents')}</span>
          <h2>Build your document vault</h2>
          <p>Upload and manage your private Resume, Certificates, Bachelor degree, and Diplomas (up to 5 MB PDFs).</p>
          ${publicAction('Open my documents', 'documents')}
        </article>
      </div>
    `;
  } else if (v === 'civic') {
    html = publicIntro('Citizen Services', 'Submit civic requests or community reports and follow progress transparently from your account.', 'civic', 'civic-hub-hero.jpg') + `
      <div class="public-grid">
        ${[
          ['CivicTrack document requests', 'Submit a request in CivicTrack and receive a CIV tracking reference.'],
          ['Community complaint', 'Report local service or community issues directly for review.'],
          ['Status tracking', 'Monitor progress from Submitted to Under Review, Ready, and Resolved.']
        ].map(([t, d]) => `
          <article class="public-card">
            <span class="public-icon terracotta">${uiIcon('civic')}</span>
            <h3>${t}</h3>
            <p>${d}</p>
            ${publicAction('Open civic services', 'civic')}
          </article>`).join('')}
      </div>
    `;
  } else {
    const toggles = [
      ['largeText', 'Large text', 'Increase base typography scale across pages and forms for comfortable reading.', 'large-text'],
      ['contrast', 'High contrast', 'Apply crisp black-and-white borders and maximum text legibility.', 'high-contrast'],
      ['simple', 'Simple mode', 'Hide decorative photos and simplify headers to solid high-clarity surfaces.', 'simple-mode'],
      ['readPage', 'Read aloud', 'Listen to the active page using your device voice or optional natural AI voice.', ''],
      ['dictate', 'Voice dictation', 'Speak directly into any selected text box using browser speech recognition.', '']
    ];
    html = publicIntro('Accessibility & Voice', 'Inclusive tools built directly into CivicTrack SL so everyone can navigate, read, and listen comfortably.', 'voice') + `
      <div class="public-grid">
        ${toggles.map(([btnId, title, desc, cls]) => {
          const pressed = cls ? String(document.body.classList.contains(cls)) : 'false';
          return `
            <article class="public-card">
              <span class="public-icon gold">${uiIcon('voice')}</span>
              <h3>${title}</h3>
              <p>${desc}</p>
              <button type="button" data-trigger-access="${btnId}" data-access-sync="${btnId}" aria-pressed="${pressed}">
                ${cls ? 'Toggle ' + title.toLowerCase() : 'Activate ' + title.toLowerCase()}
              </button>
            </article>`;
        }).join('')}
        <article class="public-card">
          <span class="public-icon">${uiIcon('profile')}</span>
          <h3>Voice engine settings</h3>
          <p>Switch between offline Device Voice and Natural Online Voice, or preview speech output.</p>
          <button type="button" data-open-access>Open voice dock →</button>
        </article>
      </div>
    `;
  }

  main.innerHTML = `<div class="public-container">${html}</div>`;
  const sectionId = location.hash.slice(1);
  if (sectionId === 'platform-resources') {
    requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView());
  }
};

document.addEventListener('click', e => {
  const accessBtn = e.target.closest('[data-open-access]');
  if (accessBtn) {
    const panel = $('#accessPanel');
    if (panel) {
      panel.hidden = !panel.hidden;
      $('#accessToggle')?.setAttribute('aria-expanded', String(!panel.hidden));
    }
    return;
  }

  const triggerBtn = e.target.closest('[data-trigger-access]');
  if (triggerBtn) {
    const target = document.getElementById(triggerBtn.dataset.triggerAccess);
    if (target) target.click();
    return;
  }

  const journeyBtn = e.target.closest('[data-journey]');
  if (journeyBtn) {
    document.querySelectorAll('[data-journey]').forEach(t => t.classList.remove('active'));
    journeyBtn.classList.add('active');
    const container = document.getElementById('journeySteps');
    if (container) container.innerHTML = renderJourneySteps(journeyBtn.dataset.journey);
  }
});

if (data.user || root.children.length) render();
