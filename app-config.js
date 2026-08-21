// HEALTH CARE HOSPITAL - Global Configuration, API Client & Unified Navigation System

const AppConfig = {
  API_BASE: '',
  
  // Auth Helpers for Patients
  getPatientToken() {
    return localStorage.getItem('hch_patient_token');
  },
  setPatientToken(token) {
    localStorage.setItem('hch_patient_token', token);
  },
  getPatientData() {
    try {
      return JSON.parse(localStorage.getItem('hch_patient_data')) || null;
    } catch(e) {
      return null;
    }
  },
  setPatientData(data) {
    localStorage.setItem('hch_patient_data', JSON.stringify(data));
  },
  clearPatientAuth() {
    localStorage.removeItem('hch_patient_token');
    localStorage.removeItem('hch_patient_data');
  },

  // Auth Helpers for Admin
  getAdminToken() {
    return localStorage.getItem('hch_admin_token');
  },
  setAdminToken(token) {
    localStorage.setItem('hch_admin_token', token);
  },
  getAdminData() {
    try {
      return JSON.parse(localStorage.getItem('hch_admin_data')) || null;
    } catch(e) {
      return null;
    }
  },
  setAdminData(data) {
    localStorage.setItem('hch_admin_data', JSON.stringify(data));
  },
  clearAdminAuth() {
    localStorage.removeItem('hch_admin_token');
    localStorage.removeItem('hch_admin_data');
  },

  // Generic Fetch API wrapper
  async fetch(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (!options.skipAuth) {
      const adminToken = this.getAdminToken();
      const patientToken = this.getPatientToken();
      const isAdminContext = window.location.pathname.includes('admin') || options.asAdmin || endpoint.startsWith('/api/admin');

      if (isAdminContext && adminToken) {
        headers['Authorization'] = `Bearer ${adminToken}`;
      } else if (patientToken && (endpoint.includes('/my') || !adminToken)) {
        headers['Authorization'] = `Bearer ${patientToken}`;
      } else if (adminToken) {
        headers['Authorization'] = `Bearer ${adminToken}`;
      } else if (patientToken) {
        headers['Authorization'] = `Bearer ${patientToken}`;
      }
    }

    try {
      const response = await fetch(endpoint, {
        ...options,
        headers
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API Error on ${endpoint}:`, error);
      return { success: false, message: 'Network error or server unreachable.' };
    }
  },

  // Toast notification helper
  showToast(message, type = 'info') {
    let container = document.getElementById('toast-notification-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-notification-container';
      container.className = 'toast toast-top toast-end z-50 fixed top-5 right-5 space-y-2';
      document.body.appendChild(container);
    }

    const alertTypes = {
      success: 'alert-success text-white',
      error: 'alert-error text-white',
      warning: 'alert-warning',
      info: 'alert-info text-white'
    };

    const icons = {
      success: 'check-circle',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info'
    };

    const toast = document.createElement('div');
    toast.className = `alert ${alertTypes[type] || 'alert-info'} shadow-2xl flex items-center p-3.5 rounded-2xl border border-white/20 animate-fade-in text-sm`;
    toast.innerHTML = `
      <i data-lucide="${icons[type] || 'info'}" class="w-5 h-5 mr-2 flex-shrink-0"></i>
      <span class="font-medium">${message}</span>
    `;

    container.appendChild(toast);
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();

    setTimeout(() => {
      toast.classList.add('opacity-0', 'transition-opacity', 'duration-500');
      setTimeout(() => toast.remove(), 500);
    }, 4000);
  },

  // Apply Dynamic Settings across the DOM
  async applyDynamicSettings() {
    try {
      const res = await this.fetch('/api/settings');
      if (res && res.success && res.settings) {
        const s = res.settings;
        window.HOSPITAL_SETTINGS = s;

        document.querySelectorAll('[data-hch="hospitalName"]').forEach(el => el.textContent = s.hospitalName || 'HEALTH CARE HOSPITAL');
        document.querySelectorAll('[data-hch="tagline"]').forEach(el => el.textContent = s.tagline || '');
        document.querySelectorAll('[data-hch="welcomeText"]').forEach(el => el.textContent = s.welcomeText || '');
        document.querySelectorAll('[data-hch="phone"]').forEach(el => {
          el.textContent = s.phone;
          if (el.tagName === 'A') el.href = `tel:${s.phone.replace(/\s+/g, '')}`;
        });
        document.querySelectorAll('[data-hch="emergencyPhone"]').forEach(el => {
          el.textContent = s.emergencyPhone;
          if (el.tagName === 'A') el.href = `tel:${s.emergencyPhone.replace(/\s+/g, '')}`;
        });
        document.querySelectorAll('[data-hch="email"]').forEach(el => {
          el.textContent = s.email;
          if (el.tagName === 'A') el.href = `mailto:${s.email}`;
        });
        document.querySelectorAll('[data-hch="address"]').forEach(el => el.textContent = s.address);
        document.querySelectorAll('[data-hch="workingHours"]').forEach(el => el.textContent = s.workingHours);
        document.querySelectorAll('[data-hch="emergencyHours"]').forEach(el => el.textContent = s.emergencyHours);

        // Stats
        if (s.statsPatients) document.querySelectorAll('[data-hch="statsPatients"]').forEach(el => el.textContent = s.statsPatients);
        if (s.statsDoctors) document.querySelectorAll('[data-hch="statsDoctors"]').forEach(el => el.textContent = s.statsDoctors);
        if (s.statsExperience) document.querySelectorAll('[data-hch="statsExperience"]').forEach(el => el.textContent = s.statsExperience);
        if (s.statsBeds) document.querySelectorAll('[data-hch="statsBeds"]').forEach(el => el.textContent = s.statsBeds);

        // Announcement Banner
        const bannerEl = document.getElementById('hospital-announcement-banner');
        if (bannerEl) {
          if (s.announcementActive && s.announcement) {
            bannerEl.innerHTML = `
              <div class="bg-gradient-to-r from-sky-600 via-primary to-teal-600 text-white py-2 px-4 text-center text-xs sm:text-sm font-medium flex items-center justify-center shadow-inner">
                <i data-lucide="bell-ring" class="w-4 h-4 mr-2 animate-bounce flex-shrink-0"></i>
                <span>${s.announcement}</span>
              </div>
            `;
            bannerEl.classList.remove('hidden');
          } else {
            bannerEl.classList.add('hidden');
          }
        }

        if (typeof lucide !== 'undefined' && lucide.createIcons) {
          lucide.createIcons();
        }
      }
    } catch (e) {
      console.warn('Could not apply dynamic settings:', e);
    }
  },

  // Setup Unified Navbar & Responsive Mobile Drawer
  setupUnifiedNavigation() {
    // Only setup for public facing pages (not admin.html)
    if (window.location.pathname.includes('admin.html')) return;

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const isPatientLoggedIn = !!this.getPatientToken();
    const patientData = this.getPatientData();

    // 1. Update/Ensure Top Navbar
    const nav = document.querySelector('nav.navbar');
    if (nav) {
      nav.className = 'navbar bg-base-100/95 backdrop-blur-md shadow-sm sticky top-0 z-30 px-3 sm:px-6 lg:px-8 border-b border-base-200';
      nav.innerHTML = `
        <div class="navbar-start flex items-center gap-2">
          <button id="mobile-menu-btn" class="btn btn-ghost btn-sm btn-circle lg:hidden text-slate-700 hover:bg-slate-100" aria-label="Toggle Menu">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
          <div class="p-2 bg-primary/10 text-primary rounded-xl flex-shrink-0">
            <i data-lucide="cross" class="w-5 h-5 sm:w-6 sm:h-6"></i>
          </div>
          <a href="index.html" class="font-black text-sm sm:text-lg text-primary tracking-tight truncate" data-hch="hospitalName">
            HEALTH CARE HOSPITAL
          </a>
        </div>

        <div class="navbar-center hidden lg:flex">
          <ul class="menu menu-horizontal px-1 font-semibold text-sm gap-1">
            <li><a href="index.html" class="${currentPage === 'index.html' || currentPage === '' ? 'active text-white bg-primary shadow-sm' : 'hover:text-primary'}"><i data-lucide="home" class="w-4 h-4 mr-1"></i> Home</a></li>
            <li><a href="services.html" class="${currentPage === 'services.html' ? 'active text-white bg-primary shadow-sm' : 'hover:text-primary'}"><i data-lucide="briefcase-medical" class="w-4 h-4 mr-1"></i> Services</a></li>
            <li><a href="doctors.html" class="${currentPage === 'doctors.html' ? 'active text-white bg-primary shadow-sm' : 'hover:text-primary'}"><i data-lucide="stethoscope" class="w-4 h-4 mr-1"></i> Our Doctors</a></li>
            <li><a href="about.html" class="${currentPage === 'about.html' ? 'active text-white bg-primary shadow-sm' : 'hover:text-primary'}"><i data-lucide="info" class="w-4 h-4 mr-1"></i> About Us</a></li>
          </ul>
        </div>

        <div class="navbar-end flex items-center gap-2">
          ${isPatientLoggedIn && patientData ? `
            <div class="dropdown dropdown-end">
              <label tabindex="0" class="btn btn-primary btn-sm rounded-full gap-2 text-white shadow">
                <i data-lucide="user" class="w-4 h-4"></i>
                <span class="hidden sm:inline font-semibold">${patientData.fullName.split(' ')[0]}</span>
                <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
              </label>
              <ul tabindex="0" class="mt-3 z-[1] p-2 shadow-2xl menu menu-sm dropdown-content bg-base-100 rounded-2xl w-56 border border-base-200">
                <li class="menu-title px-4 py-2 border-b border-base-200">
                  <span class="font-bold text-gray-800">${patientData.fullName}</span>
                  <span class="text-xs text-gray-500 font-normal truncate">${patientData.email}</span>
                </li>
                <li><a href="dashboard.html" class="py-2"><i data-lucide="layout-dashboard" class="w-4 h-4 text-primary"></i> My Appointments</a></li>
                <li><a href="dashboard.html#book" class="py-2"><i data-lucide="calendar-plus" class="w-4 h-4 text-primary"></i> Book Appointment</a></li>
                <div class="divider my-1"></div>
                <li><button id="nav-logout-btn" class="text-error py-2"><i data-lucide="log-out" class="w-4 h-4"></i> Logout</button></li>
              </ul>
            </div>
          ` : `
            <a href="dashboard.html" class="btn btn-primary btn-sm text-white shadow hidden sm:inline-flex gap-1.5">
              <i data-lucide="calendar-plus" class="w-4 h-4"></i> Book Appointment
            </a>
            <a href="login.html" class="btn btn-ghost btn-sm text-xs sm:text-sm font-semibold">
              <i data-lucide="log-in" class="w-4 h-4 mr-1"></i> Login
            </a>
          `}
        </div>
      `;

      document.getElementById('nav-logout-btn')?.addEventListener('click', () => {
        this.clearPatientAuth();
        this.showToast('You have been logged out.', 'info');
        setTimeout(() => window.location.href = 'index.html', 500);
      });
    }

    // 2. Build Mobile Off-Canvas Drawer
    if (!document.getElementById('hch-mobile-drawer')) {
      const backdrop = document.createElement('div');
      backdrop.id = 'hch-mobile-backdrop';
      backdrop.className = 'mobile-nav-backdrop';

      const drawer = document.createElement('div');
      drawer.id = 'hch-mobile-drawer';
      drawer.className = 'mobile-nav-drawer';

      drawer.innerHTML = `
        <div class="p-6">
          <!-- Brand Header -->
          <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div class="flex items-center gap-2">
              <div class="p-2 bg-primary/10 text-primary rounded-xl">
                <i data-lucide="cross" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="font-extrabold text-sm text-slate-900 leading-tight">HEALTH CARE</h3>
                <p class="text-[10px] text-sky-600 font-bold uppercase tracking-wider">Hospital Portal</p>
              </div>
            </div>
            <button id="hch-mobile-close-btn" class="btn btn-ghost btn-sm btn-circle text-slate-400 hover:text-slate-700">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- User Profile Card if logged in -->
          ${isPatientLoggedIn && patientData ? `
            <div class="bg-sky-50 p-3.5 rounded-2xl border border-sky-100 mb-6 flex items-center justify-between">
              <div class="truncate">
                <p class="font-bold text-xs text-sky-900 truncate">${patientData.fullName}</p>
                <p class="text-[10px] text-slate-500 truncate">${patientData.email}</p>
              </div>
              <a href="dashboard.html" class="btn btn-xs btn-primary text-white shadow">Portal</a>
            </div>
          ` : ''}

          <!-- Menu Section 1: Main Pages -->
          <div class="space-y-1">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 block mb-1">Hospital Menu</span>
            <a href="index.html" class="mobile-nav-item ${currentPage === 'index.html' || currentPage === '' ? 'active' : ''}">
              <i data-lucide="home" class="w-4 h-4"></i> Home
            </a>
            <a href="services.html" class="mobile-nav-item ${currentPage === 'services.html' ? 'active' : ''}">
              <i data-lucide="briefcase-medical" class="w-4 h-4"></i> Medical Services
            </a>
            <a href="doctors.html" class="mobile-nav-item ${currentPage === 'doctors.html' ? 'active' : ''}">
              <i data-lucide="stethoscope" class="w-4 h-4"></i> Our Doctors & Faculty
            </a>
            <a href="about.html" class="mobile-nav-item ${currentPage === 'about.html' ? 'active' : ''}">
              <i data-lucide="info" class="w-4 h-4"></i> About Us
            </a>
          </div>

          <!-- Menu Section 2: Patient Actions -->
          <div class="space-y-1 mt-6">
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 block mb-1">Appointments & Portal</span>
            <a href="dashboard.html" class="mobile-nav-item ${currentPage === 'dashboard.html' ? 'active' : ''}">
              <i data-lucide="calendar-plus" class="w-4 h-4"></i> Book Appointment
            </a>
            ${!isPatientLoggedIn ? `
              <a href="login.html" class="mobile-nav-item ${currentPage === 'login.html' ? 'active' : ''}">
                <i data-lucide="log-in" class="w-4 h-4"></i> Patient Login
              </a>
              <a href="signup.html" class="mobile-nav-item ${currentPage === 'signup.html' ? 'active' : ''}">
                <i data-lucide="user-plus" class="w-4 h-4"></i> Create Account
              </a>
            ` : `
              <button id="mobile-logout-btn" class="mobile-nav-item text-red-600 hover:bg-red-50 w-full text-left">
                <i data-lucide="log-out" class="w-4 h-4 text-red-600"></i> Logout
              </button>
            `}
          </div>

          <!-- Menu Section 3: Emergency Hotline -->
          <div class="mt-6 p-4 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md">
            <div class="flex items-center gap-2 mb-1">
              <i data-lucide="phone-call" class="w-4 h-4 animate-bounce"></i>
              <span class="text-xs font-bold uppercase tracking-wider">24/7 Emergency</span>
            </div>
            <a data-hch="emergencyPhone" href="tel:+8801800999999" class="text-sm font-black tracking-wide block hover:underline">
              +880 1800-999999
            </a>
          </div>
        </div>

        <!-- Drawer Bottom Staff Link -->
        <div class="p-6 pt-0 border-t border-slate-100">
          <a href="admin-login.html" class="btn btn-outline btn-sm w-full text-xs text-slate-600 hover:text-sky-600 hover:border-sky-600 mt-4">
            <i data-lucide="shield-check" class="w-4 h-4 mr-1"></i> Admin Portal
          </a>
        </div>
      `;

      document.body.appendChild(backdrop);
      document.body.appendChild(drawer);

      const openDrawer = () => {
        backdrop.classList.add('open');
        drawer.classList.add('open');
      };

      const closeDrawer = () => {
        backdrop.classList.remove('open');
        drawer.classList.remove('open');
      };

      backdrop.addEventListener('click', closeDrawer);
      document.getElementById('hch-mobile-close-btn')?.addEventListener('click', closeDrawer);

      document.getElementById('mobile-logout-btn')?.addEventListener('click', () => {
        this.clearPatientAuth();
        this.showToast('Logged out.', 'info');
        setTimeout(() => window.location.href = 'index.html', 500);
      });

      // Bind all hamburger buttons
      document.addEventListener('click', (e) => {
        if (e.target.closest('#mobile-menu-btn')) {
          openDrawer();
        }
      });
    }

    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  }
};

// Global DOM init
document.addEventListener('DOMContentLoaded', () => {
  AppConfig.applyDynamicSettings();
  AppConfig.setupUnifiedNavigation();
});
