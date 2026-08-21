// HEALTH CARE HOSPITAL - Global Configuration & API Client

const AppConfig = {
  API_BASE: window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
    ? '' 
    : '', // Uses relative path for same-origin / Vercel
  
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

    // Auto attach patient token if exists and not admin route
    if (!options.skipAuth) {
      if (endpoint.startsWith('/api/admin')) {
        const adminToken = this.getAdminToken();
        if (adminToken) headers['Authorization'] = `Bearer ${adminToken}`;
      } else {
        const patientToken = this.getPatientToken();
        if (patientToken) headers['Authorization'] = `Bearer ${patientToken}`;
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
    toast.className = `alert ${alertTypes[type] || 'alert-info'} shadow-xl flex items-center p-3 rounded-lg border border-white/20 animate-fade-in text-sm`;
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

  // Update Dynamic Hospital Settings in DOM
  async applyDynamicSettings() {
    try {
      const res = await this.fetch('/api/settings');
      if (res && res.success && res.settings) {
        const s = res.settings;
        window.HOSPITAL_SETTINGS = s;

        // Update elements with data-hch-field
        document.querySelectorAll('[data-hch="hospitalName"]').forEach(el => el.textContent = s.hospitalName || 'HEALTH CARE HOSPITAL');
        document.querySelectorAll('[data-hch="tagline"]').forEach(el => el.textContent = s.tagline || '');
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

        // Update Announcement Banner if present
        const bannerEl = document.getElementById('hospital-announcement-banner');
        if (bannerEl) {
          if (s.announcementActive && s.announcement) {
            bannerEl.innerHTML = `
              <div class="bg-gradient-to-r from-primary to-secondary text-white py-2 px-4 text-center text-xs sm:text-sm font-medium flex items-center justify-center shadow-inner">
                <i data-lucide="bell-ring" class="w-4 h-4 mr-2 animate-bounce"></i>
                <span>${s.announcement}</span>
              </div>
            `;
            bannerEl.classList.remove('hidden');
          } else {
            bannerEl.classList.add('hidden');
          }
        }

        // Initialize Lucide icons on updated elements
        if (typeof lucide !== 'undefined' && lucide.createIcons) {
          lucide.createIcons();
        }
      }
    } catch (e) {
      console.warn('Could not apply dynamic settings:', e);
    }
  }
};

// Global DOM init for navbar authentication state & settings
document.addEventListener('DOMContentLoaded', () => {
  AppConfig.applyDynamicSettings();

  // Handle auth navbar buttons (Patient login/dashboard toggle)
  const patientData = AppConfig.getPatientData();
  const patientToken = AppConfig.getPatientToken();

  const authNavContainer = document.getElementById('nav-auth-container');
  if (authNavContainer) {
    if (patientToken && patientData) {
      authNavContainer.innerHTML = `
        <div class="dropdown dropdown-end">
          <label tabindex="0" class="btn btn-primary btn-sm rounded-full gap-2 text-white shadow">
            <i data-lucide="user" class="w-4 h-4"></i>
            <span class="hidden sm:inline font-semibold">${patientData.fullName.split(' ')[0]}</span>
            <i data-lucide="chevron-down" class="w-3 h-3"></i>
          </label>
          <ul tabindex="0" class="mt-3 z-[1] p-2 shadow-2xl menu menu-sm dropdown-content bg-base-100 rounded-box w-52 border border-base-200">
            <li class="menu-title px-4 py-2 border-b border-base-200">
              <span class="font-bold text-gray-800">${patientData.fullName}</span>
              <span class="text-xs text-gray-500 font-normal">${patientData.email}</span>
            </li>
            <li><a href="dashboard.html" class="py-2"><i data-lucide="layout-dashboard" class="w-4 h-4"></i> My Appointments</a></li>
            <li><a href="dashboard.html#book" class="py-2"><i data-lucide="calendar-plus" class="w-4 h-4"></i> Book Appointment</a></li>
            <div class="divider my-1"></div>
            <li><button id="nav-logout-btn" class="text-error py-2"><i data-lucide="log-out" class="w-4 h-4"></i> Logout</button></li>
          </ul>
        </div>
      `;
      document.getElementById('nav-logout-btn')?.addEventListener('click', () => {
        AppConfig.clearPatientAuth();
        AppConfig.showToast('You have been logged out.', 'info');
        setTimeout(() => window.location.href = 'index.html', 800);
      });
    }
  }

  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
});
