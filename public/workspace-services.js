const commerceRoles = ['farmer', 'trader', 'business owner'];
const civicAndCommerceRoles = ['citizen', ...commerceRoles];

const serviceGroups = [
  {
    name: 'Information and civil records',
    icon: 'info',
    services: [
      ['informationHub', 'Information Hub'],
      ['birthCertificate', 'Apply for a birth certificate', ['citizen', 'job seeker']]
    ]
  },
  {
    name: 'Energy & Water',
    icon: 'energy',
    roles: civicAndCommerceRoles,
    services: [['electricityMeter', 'Installation of Electricity Meter']]
  },
  {
    name: 'Road Safety & Transport',
    icon: 'vehicle',
    roles: civicAndCommerceRoles,
    services: [
      ['vehicleRenewal', 'Vehicle Registration Renewal'],
      ['newVehicleRegistration', 'New Vehicle Registration Payments'],
      ['temporaryVehicleRegistration', 'Temporary Vehicle Registration (TVR) Payments'],
      ['trafficFines', 'Pay Traffic Fines'],
      ['driversLicenceRenewal', 'Driver’s Licence Renewal'],
      ['driversLicenceApplication', 'Apply for a Driver’s Licence'],
      ['internationalDrivingPermit', 'International Driving Permit (IDP)'],
      ['circulationPermit', 'SLRSA Circulation Permit']
    ]
  },
  {
    name: 'Immigration',
    icon: 'passport',
    roles: [...civicAndCommerceRoles, 'job seeker'],
    services: [
      ['passport', 'Apply for Passport'],
      ['workPermit', 'Work Permit'],
      ['residencePermit', 'Residence Permit']
    ]
  },
  {
    name: 'Education & Teaching Services',
    icon: 'tuition',
    services: [
      ['studentLoan', 'Student Loan Scheme', ['student']],
      ['teacherLicensing', 'Teacher Registration & Licensing', ['teacher']],
      ['trainingProviderRegistration', 'Training Provider Registration', ['teacher', 'business owner']],
      ['eduPay', 'EduPay', ['student']]
    ]
  },
  {
    name: 'Law Enforcement & Public Safety',
    icon: 'admin',
    roles: ['citizen', 'job seeker', 'business owner'],
    services: [['policeClearance', 'Police Clearance Certificate']]
  },
  {
    name: 'Aviation and Maritime Services',
    icon: 'globe',
    roles: civicAndCommerceRoles,
    services: [['droneRegistration', 'Drone Registration']]
  },
  {
    name: 'Community and Youth Services',
    icon: 'youth',
    roles: ['citizen'],
    services: [
      ['nationalYouthService', 'National Youth Service Registration (NYS)', ['citizen', 'student', 'job seeker']],
      ['youthOrganization', 'Registration of Youth Organization', ['citizen', 'student', 'teacher']],
      ['nationalYouthPortal', 'National Youth Portal', ['citizen', 'student', 'teacher', 'job seeker']],
      ['ngoRegistration', 'NGO Registration', ['citizen', 'business owner']],
      ['miattaEventReservation', 'Miatta Civic Centre Event Reservation Application']
    ]
  },
  {
    name: 'Register for Salone Payment Switch (SaPS)',
    icon: 'licence',
    roles: civicAndCommerceRoles,
    services: [
      ['afrimoneySaps', 'Afrimoney Customers'],
      ['qmoneySaps', 'QMoney Customers'],
      ['orangeMoneySaps', 'Orange Money Customers']
    ]
  },
  {
    name: 'Business Registration',
    icon: 'civic',
    roles: commerceRoles,
    services: [['localContentRegistration', 'Local Content Entrepreneurs Registration']]
  },
  {
    name: 'Health & Pharmaceutical Services',
    icon: 'health',
    roles: ['citizen', 'business owner'],
    services: [['pharmacyLicensing', 'Pharmacy Registration & Licensing']]
  },
  {
    name: 'Taxation, Revenue & Ports',
    icon: 'documents',
    roles: commerceRoles,
    services: [
      ['nraItas', 'NRA ITAS (Tax System)', civicAndCommerceRoles],
      ['portExitClearance', 'Port Exit Clearance'],
      ['destinationInspection', 'Destination Inspection Services']
    ]
  }
];

const popularServiceKeys = [
  'birthCertificate', 'policeClearance', 'passport', 'vehicleRenewal',
  'nationalYouthService', 'studentLoan', 'teacherLicensing', 'eduPay',
  'electricityMeter', 'localContentRegistration'
];

function workspaceServiceGroups(role) {
  return serviceGroups.map(group => ({
    ...group,
    services: group.services.filter(([, , roles = group.roles]) =>
      role === 'admin' || !roles || roles.includes(role))
  })).filter(group => group.services.length);
}

function workspaceServiceEntry([key, name], icon) {
  const configured = window.CIVIC_LINKS?.services?.[key];
  let href = '';
  if (typeof configured === 'string' && configured.trim()) {
    try {
      const url = new URL(configured);
      if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) href = url.href;
    } catch {
      // Leave invalid URLs pending.
    }
  }
  const isExternal = Boolean(href);
  if (!href && key === 'informationHub') href = 'services.html#platform-resources';
  const content = `
    ${icon ? `<span class="civic-directory-icon">${uiIcon(icon, 20)}</span>` : ''}
    <span class="civic-directory-copy">
      <span class="civic-directory-name">${esc(name)}</span>
      ${!href ? '<span class="civic-directory-state">Link pending</span>' : ''}
    </span>
    <span class="civic-directory-arrow">${uiIcon(isExternal ? 'external' : 'forward', 16)}</span>`;
  return `<li data-service="${key}">${href
    ? `<a class="civic-directory-card" href="${esc(href)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>${content}</a>`
    : `<button class="civic-directory-card" type="button" data-pending-service="${key}" aria-haspopup="dialog">${content}</button>`}</li>`;
}

function popularWorkspaceServices(role) {
  const services = workspaceServiceGroups(role).flatMap(group =>
    group.services.filter(([key]) => popularServiceKeys.includes(key)).map(service => workspaceServiceEntry(service, group.icon)));
  return `
    <section class="civic-directory" aria-labelledby="civicDirectoryTitle">
      <div class="section-heading">
        <h2 id="civicDirectoryTitle">Popular services</h2>
        <a class="public-button" href="#services">Browse all services</a>
      </div>
      <ul class="civic-directory-grid" role="list">${services.join('')}</ul>
    </section>`;
}

function renderWorkspaceServices(role) {
  main.innerHTML = `
    <div class="dash-heading"><h1>Service directory</h1></div>
    <div class="workspace-service-groups">
      ${workspaceServiceGroups(role).map(group => `
        <section class="card workspace-service-group">
          <h2>${uiIcon(group.icon, 20)} ${esc(group.name)}</h2>
          <ul role="list">${group.services.map(service => workspaceServiceEntry(service)).join('')}</ul>
        </section>`).join('')}
    </div>`;
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-pending-service]');
  if (!trigger || !data.user) return;
  const service = workspaceServiceGroups(data.user.role)
    .flatMap(group => group.services)
    .find(([key]) => key === trigger.dataset.pendingService);
  if (!service) return;

  modal.setAttribute('aria-labelledby', 'pendingServiceTitle');
  modal.addEventListener('close', () => modal.removeAttribute('aria-labelledby'), { once: true });
  show(`<h2 id="pendingServiceTitle">${esc(service[1])}</h2>
    <p>The application link has not been added yet.</p>`);
});
