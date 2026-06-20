/* ════════════════════════════════════════
   REDPULSE — BLOOD DONOR APP
   script.js
   ════════════════════════════════════════ */

// ── STATE ──────────────────────────────
let currentPage    = 'loginPage';
let pageStack      = [];
let currentUser    = null;
let donorProfile   = {};
let selectedBlood  = '';
let selectedReqBlood = '';
let donationHistory  = [];
let submittedRequests = [];

// ── SAMPLE REQUEST DATA ─────────────────
const SAMPLE_REQUESTS = [
  {
    id: 1,
    name: 'Rahul Mehta',
    initial: 'R',
    blood: 'O+',
    hospital: 'Apollo Hospital, Hyderabad',
    emergency: 'Emergency Surgery',
    urgency: 'critical',
    distance: '1.2 km',
    units: 2,
    time: '10 mins ago'
  },
  {
    id: 2,
    name: 'Priya Iyer',
    initial: 'P',
    blood: 'B+',
    hospital: 'Care Hospital, Secunderabad',
    emergency: 'Accident Case',
    urgency: 'urgent',
    distance: '3.5 km',
    units: 1,
    time: '24 mins ago'
  },
  {
    id: 3,
    name: 'Mohammed Asif',
    initial: 'M',
    blood: 'AB+',
    hospital: 'KIMS Hospital, Kondapur',
    emergency: 'Cancer Treatment',
    urgency: 'moderate',
    distance: '6.2 km',
    units: 3,
    time: '41 mins ago'
  }
];

// ── BACKGROUND SLIDESHOW ────────────────
(function initSlideshow() {
  const slides = document.querySelectorAll('.bg-slide');
  let current = 0;

  function nextSlide() {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
  }

  // Change slide every 5 seconds
  setInterval(nextSlide, 5000);
})();

// ── NAVIGATION ──────────────────────────
function navigate(pageId, title) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
    p.classList.add('hidden');
  });

  const target = document.getElementById(pageId);
  if (!target) return;

  target.classList.remove('hidden');
  target.classList.add('active');

  pageStack.push(currentPage);
  currentPage = pageId;

  updateTopbar(pageId, title);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Page-specific data loads
  if (pageId === 'requestListPage')  renderRequestList();
  if (pageId === 'donorHistoryPage') renderHistory();
  if (pageId === 'donorMenuPage')    updateDonorHeader();
  if (pageId === 'myRequestsPage')   renderMyRequests();
}

function goBack() {
  if (pageStack.length === 0) return;
  const prev = pageStack.pop();

  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
    p.classList.add('hidden');
  });

  const target = document.getElementById(prev);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('active');
  }

  currentPage = prev;

  const pageTitles = {
    loginPage:        '',
    signupPage:       'Create Account',
    homePage:         '',
    donorMenuPage:    'Donor Portal',
    donorRegPage:     'Donor Registration',
    requestListPage:  'Blood Requests',
    donorHistoryPage: 'My Donations',
    requesterMenuPage:'Requester Portal',
    requesterRegPage: 'Submit a Request',
    notificationsPage:'Notifications',
    myRequestsPage:   'My Requests',
    certificatePage:  'Certificate'
  };

  updateTopbar(prev, pageTitles[prev] || '');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateTopbar(pageId, title) {
  const bar   = document.getElementById('topbar');
  const label = document.getElementById('pageTitle');
  const noBar = ['loginPage', 'homePage'];

  if (noBar.includes(pageId)) {
    bar.classList.add('hidden');
    return;
  }

  bar.classList.remove('hidden');
  label.textContent = title || 'RedPulse';
}

// ── AUTH ────────────────────────────────
function login() {
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;

  if (!u || !p) { showToast('Please enter username and password'); return; }

  currentUser = { name: u.charAt(0).toUpperCase() + u.slice(1) };
  document.getElementById('welcomeName').textContent = currentUser.name;

  pageStack = [];
  navigate('homePage', '');
  showToast('Welcome back, ' + currentUser.name + ' 🩸');
}

function signup() {
  const name  = document.getElementById('regFullName').value.trim();
  const user  = document.getElementById('regUser').value.trim();
  const pass  = document.getElementById('regPass').value;
  const pass2 = document.getElementById('regPass2').value;

  if (!name || !user || !pass) { showToast('Please fill all fields'); return; }
  if (pass !== pass2)          { showToast('Passwords do not match'); return; }
  if (pass.length < 6)         { showToast('Password must be at least 6 characters'); return; }

  currentUser = { name };
  document.getElementById('welcomeName').textContent = name;

  pageStack = [];
  navigate('homePage', '');
  showToast('Account created! Welcome, ' + name + ' 🩸');
}

function logout() {
  currentUser   = null;
  donorProfile  = {};
  selectedBlood = '';
  pageStack     = [];

  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
    p.classList.add('hidden');
  });

  document.getElementById('loginPage').classList.add('active');
  currentPage = 'loginPage';
  document.getElementById('topbar').classList.add('hidden');

  showToast('Logged out successfully');
}

// ── BLOOD GROUP SELECTOR ─────────────────
function selectBlood(btn) {
  document.querySelectorAll('#bloodGroupGrid .bg-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedBlood = btn.textContent.replace('−', '-');
  document.getElementById('dBlood').value = selectedBlood;
}

function selectReqBlood(btn) {
  document.querySelectorAll('#reqBloodGrid .bg-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedReqBlood = btn.textContent.replace('−', '-');
  document.getElementById('rBlood').value = selectedReqBlood;
}

// ── DONOR ───────────────────────────────
function saveDonorProfile() {
  const name  = document.getElementById('dName').value.trim();
  const age   = document.getElementById('dAge').value;
  const blood = document.getElementById('dBlood').value;

  if (!name)  { showToast('Please enter your full name'); return; }
  if (!age)   { showToast('Please enter your age'); return; }
  if (!blood) { showToast('Please select your blood group'); return; }

  donorProfile = {
    name,
    age,
    blood,
    phone:   document.getElementById('dPhone').value,
    address: document.getElementById('dAddress').value,
    aadhar:  document.getElementById('dAadhar').value
  };

  showToast('Profile saved! You are now a verified donor ✓');
  setTimeout(() => navigate('donorMenuPage', 'Donor Portal'), 700);
}

function updateDonorHeader() {
  const name = donorProfile.name || (currentUser ? currentUser.name : 'Donor');
  const avatar = name.charAt(0).toUpperCase();

  document.getElementById('donorProfileName').textContent = name;
  document.getElementById('donorAvatarDisplay').textContent = avatar;
}

// ── REQUEST LIST ─────────────────────────
function renderRequestList() {
  const el = document.getElementById('requestListContent');

  el.innerHTML = SAMPLE_REQUESTS.map(r => {
    const urgencyClass = r.urgency === 'critical' ? 'critical' :
                         r.urgency === 'urgent'   ? 'urgent'   : 'moderate';
    const urgencyLabel = r.urgency === 'critical' ? '🔴 Critical' :
                         r.urgency === 'urgent'   ? '🟡 Urgent'   : '🟢 Moderate';

    return `
      <div class="req-item">
        <div class="req-top">
          <div class="req-avatar">${r.initial}</div>
          <div>
            <div class="req-name">${r.name}</div>
            <div class="req-hosp">${r.hospital}</div>
          </div>
        </div>
        <div class="req-badges">
          <span class="blood-chip">${r.blood}</span>
          <span class="urgency-chip ${urgencyClass}">${urgencyLabel}</span>
        </div>
        <div class="req-details">
          <span class="req-detail-item">🏥 ${r.emergency}</span>
          <span class="req-detail-item">💉 ${r.units} unit${r.units > 1 ? 's' : ''}</span>
          <span class="req-detail-item">📍 ${r.distance}</span>
          <span class="req-detail-item">🕒 ${r.time}</span>
        </div>
        <button class="btn btn-red" onclick="acceptRequest(${r.id})">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          Accept This Request
        </button>
      </div>
    `;
  }).join('');
}

function acceptRequest(id) {
  const req   = SAMPLE_REQUESTS.find(r => r.id === id);
  const dName = donorProfile.name || (currentUser ? currentUser.name : 'Anonymous Donor');

  // Populate certificate
  document.getElementById('certDonorName').textContent = dName;
  document.getElementById('certId').textContent = 'RP-' + Math.floor(100000 + Math.random() * 900000);
  document.getElementById('certDate').textContent = new Date().toLocaleDateString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  // Save to history
  donationHistory.push({
    patient:  req.name,
    blood:    req.blood,
    hospital: req.hospital,
    date:     new Date().toLocaleDateString('en-IN')
  });

  document.getElementById('totalDonations').textContent = donationHistory.length;
  document.getElementById('livesSaved').textContent     = donationHistory.length;

  pageStack = [];
  navigate('certificatePage', 'Donation Certificate');
  showToast('Request accepted! Certificate issued 🎉');
}

// ── DONOR HISTORY ────────────────────────
function renderHistory() {
  const el = document.getElementById('historyList');

  if (!donationHistory.length) {
    el.innerHTML = '<div class="empty-state">No donations yet.<br>Accept a request to get started.</div>';
    return;
  }

  el.innerHTML = donationHistory.map(d => `
    <div class="hist-item">
      <div class="hist-avatar">${d.patient.charAt(0)}</div>
      <div class="hist-info">
        <h4>${d.patient}</h4>
        <p>${d.hospital} · ${d.date}</p>
      </div>
      <span class="blood-chip">${d.blood}</span>
    </div>
  `).join('');
}

// ── REQUESTER ───────────────────────────
function submitRequest() {
  const patient   = document.getElementById('rPatient').value.trim();
  const blood     = document.getElementById('rBlood').value;
  const hospital  = document.getElementById('rHospital').value.trim();
  const emergency = document.getElementById('rEmergency').value;

  if (!patient)   { showToast('Please enter patient name'); return; }
  if (!blood)     { showToast('Please select blood group needed'); return; }
  if (!hospital)  { showToast('Please enter hospital name'); return; }
  if (!emergency) { showToast('Please select emergency type'); return; }

  submittedRequests.push({
    patient,
    blood,
    hospital,
    emergency,
    aadhar: document.getElementById('rAadhar').value,
    units:  document.getElementById('rUnits').value || 1,
    date:   new Date().toLocaleDateString('en-IN'),
    status: 'Searching Donors'
  });

  showToast('🚨 Request submitted! Alerting donors nearby...');
  setTimeout(() => navigate('requesterMenuPage', 'Requester Portal'), 900);
}

function renderMyRequests() {
  const el = document.getElementById('myRequestsList');

  if (!submittedRequests.length) {
    el.innerHTML = '<div class="empty-state">No requests submitted yet.</div>';
    return;
  }

  el.innerHTML = submittedRequests.map(r => `
    <div class="req-item">
      <div class="req-top">
        <div class="req-avatar">${r.patient.charAt(0)}</div>
        <div>
          <div class="req-name">${r.patient}</div>
          <div class="req-hosp">${r.hospital}</div>
        </div>
        <span class="blood-chip">${r.blood}</span>
      </div>
      <div class="req-details">
        <span class="req-detail-item">🏥 ${r.emergency}</span>
        <span class="req-detail-item">📅 ${r.date}</span>
      </div>
      <div><span class="urgency-chip urgent">⏳ ${r.status}</span></div>
    </div>
  `).join('');
}

// ── FILE UPLOAD ─────────────────────────
function triggerUpload(id) {
  document.getElementById(id).click();
}

function previewImage(input, previewId) {
  const file = input.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    const img = document.getElementById(previewId);
    img.src          = e.target.result;
    img.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

// ── TOAST ───────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ── INIT ────────────────────────────────
(function init() {
  document.querySelectorAll('.page').forEach(p => {
    if (!p.classList.contains('active')) {
      p.classList.add('hidden');
    }
  });
})();