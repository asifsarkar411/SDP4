// HEALTH CARE HOSPITAL - Super Admin Panel Client Controller

const AdminApp = {
  activeTab: 'overview',
  doctorsList: [],
  appointmentsList: [],
  servicesList: [],
  patientsList: [],
  messagesList: [],
  currentModalApp: null,

  async init() {
    // 1. Auth Guard
    const token = AppConfig.getAdminToken();
    if (!token) {
      window.location.href = 'admin-login.html';
      return;
    }

    // Verify token validity with backend
    try {
      const meRes = await AppConfig.fetch('/api/admin/me');
      if (!meRes || !meRes.success || !meRes.admin) {
        AppConfig.clearAdminAuth();
        AppConfig.showToast('Admin session expired. Please log in again.', 'warning');
        setTimeout(() => window.location.href = 'admin-login.html', 800);
        return;
      }
      AppConfig.setAdminData(meRes.admin);
      const userDisplay = document.getElementById('admin-user-display');
      if (userDisplay) userDisplay.textContent = meRes.admin.fullName || meRes.admin.username || 'Super Admin';
    } catch (e) {
      console.warn('Admin token check error:', e);
    }

    // 2. Setup Listeners & Clock
    this.setupClock();
    this.setupNavigation();
    this.setupModalsAndForms();

    // 3. Load Initial Tab Data
    await this.loadStats();
    await this.loadAppointments();
    await this.loadDoctors();
    await this.loadServices();
    await this.loadPatients();
    await this.loadMessages();
    await this.loadSettingsForm();

    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  },

  setupClock() {
    const clock = document.getElementById('live-clock');
    const update = () => {
      const now = new Date();
      if (clock) {
        clock.textContent = now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
      }
    };
    update();
    setInterval(update, 1000);
  },

  setupNavigation() {
    // Sidebar Tabs
    document.querySelectorAll('.sidebar-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = btn.dataset.tab;
        if (tab) this.switchTab(tab);
      });
    });

    // Mobile Toggle
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.getElementById('admin-sidebar');
    if (mobileToggle && sidebar) {
      mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('hidden');
      });
    }

    // Refresh Button
    document.getElementById('refresh-data-btn')?.addEventListener('click', async () => {
      AppConfig.showToast('Refreshing dashboard data...', 'info');
      await this.loadStats();
      if (this.activeTab === 'appointments') await this.loadAppointments();
      if (this.activeTab === 'doctors') await this.loadDoctors();
      if (this.activeTab === 'services') await this.loadServices();
      if (this.activeTab === 'patients') await this.loadPatients();
      if (this.activeTab === 'messages') await this.loadMessages();
      if (this.activeTab === 'settings') await this.loadSettingsForm();
    });

    // Logout
    document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
      AppConfig.clearAdminAuth();
      AppConfig.showToast('Logged out of Admin Portal.', 'info');
      setTimeout(() => window.location.href = 'admin-login.html', 500);
    });
  },

  switchTab(tabId) {
    this.activeTab = tabId;

    // Update Sidebar Active state
    document.querySelectorAll('.sidebar-link').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    // Hide all tabs, show active
    document.querySelectorAll('.admin-tab').forEach(section => {
      section.classList.add('hidden');
    });

    const activeSection = document.getElementById(`tab-${tabId}`);
    if (activeSection) activeSection.classList.remove('hidden');

    // Update Header Title
    const titles = {
      overview: { title: 'Dashboard Overview', sub: 'Real-time medical center metrics & operations' },
      appointments: { title: 'Appointments Manager', sub: 'Manage, confirm, reschedule and review patient bookings' },
      doctors: { title: 'Doctors & Faculty Management', sub: 'Control doctor profiles, specialties, schedules, and active state' },
      services: { title: 'Medical Services & Facilities', sub: 'Manage hospital departments, specialties, and diagnostic labs' },
      patients: { title: 'Patient Accounts & Directory', sub: 'Registered patient accounts and their complete medical visits' },
      messages: { title: 'Inquiries & Contact Messages', sub: 'Visitor inquiries sent via floating contact and helpdesk' },
      settings: { title: 'Hospital CMS & Settings', sub: 'Update hospital name, emergency numbers, working hours, and announcements' },
      security: { title: 'Admin Security & Credentials', sub: 'Manage super admin password and access credentials' }
    };

    if (titles[tabId]) {
      document.getElementById('page-title').textContent = titles[tabId].title;
      document.getElementById('page-subtitle').textContent = titles[tabId].sub;
    }

    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  },

  // ================= 1. STATS & OVERVIEW =================
  async loadStats() {
    const res = await AppConfig.fetch('/api/admin/stats');
    if (res && res.success) {
      const s = res.stats;
      document.getElementById('stat-total-app').textContent = s.totalAppointments || 0;
      document.getElementById('stat-today-app').textContent = s.todayAppointments || 0;
      document.getElementById('stat-pending-app').textContent = s.pendingAppointments || 0;
      document.getElementById('stat-total-doc').textContent = s.totalDoctors || 0;
      document.getElementById('stat-active-doc').textContent = s.activeDoctors || 0;
      document.getElementById('stat-total-pat').textContent = s.totalPatients || 0;

      // Badges
      document.getElementById('badge-pending-count').textContent = s.pendingAppointments || 0;
      document.getElementById('badge-doctors-count').textContent = s.totalDoctors || 0;
      document.getElementById('badge-messages-count').textContent = s.unreadMessages || 0;

      // Render Recent Appointments in Overview
      const recentTbody = document.getElementById('overview-recent-appointments');
      if (recentTbody && res.recentAppointments) {
        if (res.recentAppointments.length === 0) {
          recentTbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-slate-400">No appointments recorded yet.</td></tr>`;
        } else {
          recentTbody.innerHTML = res.recentAppointments.map(app => `
            <tr>
              <td>
                <div class="font-bold text-slate-800">${app.patientName}</div>
                <div class="text-xs text-slate-400 font-mono">${app.patientPhone || app.patientEmail}</div>
              </td>
              <td>
                <div class="font-medium text-sky-700">${app.doctorName}</div>
                <div class="text-xs text-slate-400">${app.speciality || 'Specialist'}</div>
              </td>
              <td>
                <div class="font-semibold text-slate-700">${app.appointmentDate}</div>
                <div class="text-xs text-slate-400 font-mono">${app.appointmentTime}</div>
              </td>
              <td class="max-w-[150px] truncate text-slate-600">${app.reason || 'Consultation'}</td>
              <td>${this.getStatusBadge(app.status)}</td>
              <td>
                <button onclick="AdminApp.openAppointmentModal('${app._id}')" class="btn btn-xs btn-outline btn-info">
                  View
                </button>
              </td>
            </tr>
          `).join('');
        }
      }
    }
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  },

  getStatusBadge(status) {
    const badges = {
      Pending: '<span class="badge badge-warning text-xs font-semibold">Pending</span>',
      Confirmed: '<span class="badge badge-success text-white text-xs font-semibold">Confirmed</span>',
      Completed: '<span class="badge badge-info text-white text-xs font-semibold">Completed</span>',
      Cancelled: '<span class="badge badge-error text-white text-xs font-semibold">Cancelled</span>'
    };
    return badges[status] || `<span class="badge badge-ghost text-xs">${status}</span>`;
  },

  // ================= 2. APPOINTMENTS MANAGER =================
  async loadAppointments() {
    const tbody = document.getElementById('appointments-table-body');
    const searchVal = document.getElementById('appointment-search-input')?.value || '';
    const statusVal = document.getElementById('appointment-filter-status')?.value || 'all';
    const dateVal = document.getElementById('appointment-filter-date')?.value || '';

    let url = `/api/appointments?status=${statusVal}`;
    if (searchVal) url += `&search=${encodeURIComponent(searchVal)}`;
    if (dateVal) url += `&date=${encodeURIComponent(dateVal)}`;

    const res = await AppConfig.fetch(url);
    if (res && res.success) {
      this.appointmentsList = res.appointments || [];
      if (this.appointmentsList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-slate-400">No appointments matching filters found.</td></tr>`;
      } else {
        tbody.innerHTML = this.appointmentsList.map(app => `
          <tr class="hover:bg-slate-50 transition-colors">
            <td>
              <div class="font-bold text-slate-800">${app.appointmentDate}</div>
              <div class="text-xs text-sky-600 font-mono font-bold">${app.appointmentTime}</div>
              <div class="text-[10px] text-slate-400 font-mono">ID: ${app._id.slice(-6).toUpperCase()}</div>
            </td>
            <td>
              <div class="font-bold text-slate-900">${app.patientName}</div>
              <div class="text-xs text-slate-600"><i data-lucide="phone" class="w-3 h-3 inline"></i> ${app.patientPhone}</div>
              <div class="text-xs text-slate-400 truncate max-w-[180px]">${app.patientEmail}</div>
            </td>
            <td>
              <div class="font-semibold text-sky-800">${app.doctorName}</div>
              <div class="text-xs text-slate-500">${app.speciality || 'General'}</div>
              <div class="text-[11px] text-slate-400">${app.branch || 'Main Hospital'}</div>
            </td>
            <td>
              <div class="font-medium text-slate-700">${app.reason || 'General Checkup'}</div>
              ${app.notes ? `<div class="text-xs text-slate-400 italic truncate max-w-[150px]">"${app.notes}"</div>` : ''}
              ${app.adminRemarks ? `<div class="text-xs text-emerald-600 font-medium">Note: ${app.adminRemarks}</div>` : ''}
            </td>
            <td>
              <div class="dropdown">
                <label tabindex="0" class="cursor-pointer">
                  ${this.getStatusBadge(app.status)}
                </label>
                <ul tabindex="0" class="dropdown-content z-[1] menu p-2 shadow-xl bg-base-100 rounded-box w-36 border border-slate-200 text-xs">
                  <li><button onclick="AdminApp.quickStatusChange('${app._id}', 'Confirmed')" class="text-success"><i data-lucide="check" class="w-3.5 h-3.5"></i> Confirmed</button></li>
                  <li><button onclick="AdminApp.quickStatusChange('${app._id}', 'Completed')" class="text-info"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> Completed</button></li>
                  <li><button onclick="AdminApp.quickStatusChange('${app._id}', 'Pending')" class="text-warning"><i data-lucide="clock" class="w-3.5 h-3.5"></i> Pending</button></li>
                  <li><button onclick="AdminApp.quickStatusChange('${app._id}', 'Cancelled')" class="text-error"><i data-lucide="x" class="w-3.5 h-3.5"></i> Cancelled</button></li>
                </ul>
              </div>
            </td>
            <td class="text-right space-x-1">
              <button onclick="AdminApp.openAppointmentModal('${app._id}')" class="btn btn-xs btn-outline btn-primary" title="View & Edit">
                <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="AdminApp.deleteAppointment('${app._id}')" class="btn btn-xs btn-ghost text-error" title="Delete">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </td>
          </tr>
        `).join('');
      }
    }
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  },

  async quickStatusChange(id, newStatus) {
    const res = await AppConfig.fetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus })
    });
    if (res && res.success) {
      AppConfig.showToast(`Status changed to ${newStatus}`, 'success');
      await this.loadAppointments();
      await this.loadStats();
    } else {
      AppConfig.showToast(res.message || 'Error updating status', 'error');
    }
  },

  async openAppointmentModal(appId) {
    const app = this.appointmentsList.find(a => a._id === appId);
    if (!app) return;
    this.currentModalApp = app;

    document.getElementById('app-modal-id').textContent = `Appointment Reference ID: ${app._id}`;
    document.getElementById('app-modal-target-id').value = app._id;
    document.getElementById('app-modal-status-select').value = app.status;
    document.getElementById('app-modal-remarks').value = app.adminRemarks || '';

    const detailsDiv = document.getElementById('app-modal-details');
    detailsDiv.innerHTML = `
      <div class="grid grid-cols-2 gap-3">
        <div><span class="text-slate-400 text-xs">Patient:</span> <strong class="text-slate-800">${app.patientName}</strong></div>
        <div><span class="text-slate-400 text-xs">Phone:</span> <strong class="text-slate-800">${app.patientPhone}</strong></div>
        <div><span class="text-slate-400 text-xs">Email:</span> <span class="text-slate-700">${app.patientEmail}</span></div>
        <div><span class="text-slate-400 text-xs">Age / Gender:</span> <span class="text-slate-700">${app.patientAge || '--'} yrs / ${app.patientGender || 'Male'}</span></div>
        <div><span class="text-slate-400 text-xs">Doctor:</span> <strong class="text-sky-700">${app.doctorName}</strong></div>
        <div><span class="text-slate-400 text-xs">Speciality:</span> <span class="text-slate-700">${app.speciality || 'General'}</span></div>
        <div><span class="text-slate-400 text-xs">Date:</span> <strong>${app.appointmentDate}</strong></div>
        <div><span class="text-slate-400 text-xs">Time:</span> <strong>${app.appointmentTime}</strong></div>
      </div>
      <div class="mt-2 pt-2 border-t border-slate-200">
        <span class="text-slate-400 text-xs">Reason for visit:</span>
        <p class="text-slate-800 font-medium">${app.reason || 'General Consultation'}</p>
        ${app.notes ? `<p class="text-xs text-slate-500 mt-1 italic">Patient Notes: "${app.notes}"</p>` : ''}
      </div>
    `;

    document.getElementById('appointment-modal').showModal();
  },

  async deleteAppointment(id) {
    if (!confirm('Are you sure you want to remove this appointment record?')) return;
    const res = await AppConfig.fetch(`/api/appointments/${id}`, { method: 'DELETE' });
    if (res && res.success) {
      AppConfig.showToast('Appointment removed successfully', 'success');
      await this.loadAppointments();
      await this.loadStats();
    }
  },

  printAppointmentSlip(app) {
    if (!app) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Appointment Invoice Slip - ${app.patientName}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1e293b; max-width: 650px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #0284c7; padding-bottom: 15px; margin-bottom: 20px; }
          .header h1 { color: #0284c7; margin: 0; font-size: 24px; text-transform: uppercase; }
          .header p { margin: 4px 0 0; font-size: 13px; color: #64748b; }
          .badge { display: inline-block; padding: 4px 12px; background: #e0f2fe; color: #0369a1; border-radius: 20px; font-size: 12px; font-weight: bold; }
          .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 20px; }
          .row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
          .label { color: #64748b; }
          .val { font-weight: bold; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #94a3b8; border-top: 1px dashed #cbd5e1; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>HEALTH CARE HOSPITAL</h1>
          <p>123 Health St, Medical City | Emergency: +880 1800-999999</p>
          <div style="margin-top: 10px;"><span class="badge">CONFIRMED APPOINTMENT SLIP</span></div>
        </div>

        <div class="box">
          <div class="row"><span class="label">Appointment ID:</span><span class="val font-mono">${app._id}</span></div>
          <div class="row"><span class="label">Patient Name:</span><span class="val">${app.patientName}</span></div>
          <div class="row"><span class="label">Patient Phone:</span><span class="val">${app.patientPhone}</span></div>
          <div class="row"><span class="label">Patient Email:</span><span class="val">${app.patientEmail}</span></div>
          <div class="row"><span class="label">Consultant Doctor:</span><span class="val" style="color: #0284c7;">${app.doctorName}</span></div>
          <div class="row"><span class="label">Department:</span><span class="val">${app.speciality || 'General Medicine'}</span></div>
          <div class="row"><span class="label">Appointment Date:</span><span class="val">${app.appointmentDate}</span></div>
          <div class="row"><span class="label">Appointment Time:</span><span class="val">${app.appointmentTime}</span></div>
          <div class="row"><span class="label">Reason for Visit:</span><span class="val">${app.reason || 'General Consultation'}</span></div>
          <div class="row"><span class="label">Current Status:</span><span class="val">${app.status}</span></div>
        </div>

        <p style="font-size: 13px; color: #475569;">
          * Please arrive at the OPD reception at least 15 minutes before the scheduled time.<br/>
          * Carry this printed slip or digital confirmation on your mobile device.
        </p>

        <div class="footer">
          Thank you for choosing HEALTH CARE HOSPITAL. Dedicated to your wellness.
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  },

  // ================= 3. DOCTORS MANAGEMENT =================
  async loadDoctors() {
    const container = document.getElementById('doctors-grid-container');
    const res = await AppConfig.fetch('/api/doctors?all=true');
    if (res && res.success) {
      this.doctorsList = res.doctors || [];
      if (this.doctorsList.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400">No doctors registered yet. Click "Add New Doctor".</div>`;
      } else {
        container.innerHTML = this.doctorsList.map(doc => `
          <div class="card bg-white shadow-sm border border-slate-100 rounded-2xl p-5 hover:shadow-md transition-shadow">
            <div class="flex items-start gap-4">
              <div class="avatar">
                <div class="w-16 h-16 rounded-2xl ring-2 ring-sky-500/20 overflow-hidden bg-slate-100">
                  <img src="${doc.image || 'https://storage.googleapis.com/proudcity/mebanenc/uploads/2021/03/placeholder-user.png'}" alt="${doc.name}" onerror="this.src='https://storage.googleapis.com/proudcity/mebanenc/uploads/2021/03/placeholder-user.png'" class="object-cover w-full h-full" />
                </div>
              </div>
              <div class="flex-grow">
                <div class="flex items-center justify-between">
                  <span class="badge ${doc.isActive ? 'badge-success text-white' : 'badge-ghost text-slate-400'} badge-sm font-semibold text-[10px]">
                    ${doc.isActive ? 'Active' : 'On Leave'}
                  </span>
                  <span class="text-xs font-bold text-sky-700">Fee: ${doc.consultationFee || 1000} BDT</span>
                </div>
                <h4 class="font-bold text-slate-900 text-base mt-1">${doc.name}</h4>
                <p class="text-xs font-semibold text-sky-600">${doc.speciality}</p>
                <p class="text-[11px] text-slate-500 mt-0.5 line-clamp-1">${doc.qualification}</p>
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span class="text-slate-500 flex items-center gap-1">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400"></i> ${doc.roomNo || 'OPD'}
              </span>
              <span class="text-slate-500 flex items-center gap-1">
                <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i> ${doc.timeSlots?.length || 10} Slots
              </span>
              <div class="space-x-1">
                <button onclick="AdminApp.openEditDoctorModal('${doc._id}')" class="btn btn-xs btn-outline btn-primary" title="Edit Doctor">
                  <i data-lucide="edit-2" class="w-3 h-3"></i> Edit
                </button>
                <button onclick="AdminApp.deleteDoctor('${doc._id}')" class="btn btn-xs btn-ghost text-error" title="Delete">
                  <i data-lucide="trash-2" class="w-3 h-3"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('');
      }
    }
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  },

  openAddDoctorModal() {
    document.getElementById('doctor-modal-title').textContent = 'Add New Doctor';
    document.getElementById('doctor-form').reset();
    document.getElementById('doc-id').value = '';
    document.getElementById('doc-active').value = 'true';
    document.getElementById('doctor-modal').showModal();
  },

  openEditDoctorModal(id) {
    const doc = this.doctorsList.find(d => d._id === id);
    if (!doc) return;
    document.getElementById('doctor-modal-title').textContent = `Edit Doctor: ${doc.name}`;
    document.getElementById('doc-id').value = doc._id;
    document.getElementById('doc-name').value = doc.name;
    document.getElementById('doc-speciality').value = doc.speciality;
    document.getElementById('doc-qualification').value = doc.qualification;
    document.getElementById('doc-experience').value = doc.experience || '';
    document.getElementById('doc-fee').value = doc.consultationFee || 1000;
    document.getElementById('doc-room').value = doc.roomNo || '';
    document.getElementById('doc-active').value = doc.isActive ? 'true' : 'false';
    document.getElementById('doc-image').value = doc.image || '';
    document.getElementById('doc-bio').value = doc.bio || '';
    document.getElementById('doctor-modal').showModal();
  },

  async deleteDoctor(id) {
    if (!confirm('Are you sure you want to remove this doctor from the hospital registry?')) return;
    const res = await AppConfig.fetch(`/api/doctors/${id}`, { method: 'DELETE' });
    if (res && res.success) {
      AppConfig.showToast('Doctor deleted successfully.', 'success');
      await this.loadDoctors();
      await this.loadStats();
    }
  },

  // ================= 4. SERVICES MANAGEMENT =================
  async loadServices() {
    const container = document.getElementById('services-grid-container');
    const res = await AppConfig.fetch('/api/services');
    if (res && res.success) {
      this.servicesList = res.services || [];
      if (this.servicesList.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400">No medical services created yet.</div>`;
      } else {
        container.innerHTML = this.servicesList.map(srv => `
          <div class="card bg-white shadow-sm border border-slate-100 rounded-2xl p-5 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between mb-3">
              <div class="p-3 bg-sky-50 text-sky-600 rounded-xl">
                <i data-lucide="${srv.icon || 'briefcase-medical'}" class="w-6 h-6"></i>
              </div>
              <div class="flex items-center gap-2">
                <span class="badge badge-sm badge-info text-white font-semibold text-[10px]">${srv.category || 'Specialty'}</span>
                ${srv.isFeatured ? '<span class="badge badge-sm badge-warning text-[10px]">Featured</span>' : ''}
              </div>
            </div>
            <h4 class="font-bold text-slate-900 text-base">${srv.title}</h4>
            <p class="text-xs text-slate-500 mt-1 line-clamp-3">${srv.description}</p>
            <div class="mt-4 pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button onclick="AdminApp.openEditServiceModal('${srv._id}')" class="btn btn-xs btn-outline btn-primary">
                <i data-lucide="edit-2" class="w-3 h-3"></i> Edit
              </button>
              <button onclick="AdminApp.deleteService('${srv._id}')" class="btn btn-xs btn-ghost text-error">
                <i data-lucide="trash-2" class="w-3 h-3"></i>
              </button>
            </div>
          </div>
        `).join('');
      }
    }
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  },

  openAddServiceModal() {
    document.getElementById('service-modal-title').textContent = 'Add New Service';
    document.getElementById('service-form').reset();
    document.getElementById('srv-id').value = '';
    document.getElementById('srv-featured').checked = true;
    document.getElementById('service-modal').showModal();
  },

  openEditServiceModal(id) {
    const srv = this.servicesList.find(s => s._id === id);
    if (!srv) return;
    document.getElementById('service-modal-title').textContent = `Edit Service: ${srv.title}`;
    document.getElementById('srv-id').value = srv._id;
    document.getElementById('srv-title').value = srv.title;
    document.getElementById('srv-category').value = srv.category || 'Specialty';
    document.getElementById('srv-icon').value = srv.icon || 'briefcase-medical';
    document.getElementById('srv-description').value = srv.description || '';
    document.getElementById('srv-featured').checked = srv.isFeatured !== false;
    document.getElementById('service-modal').showModal();
  },

  async deleteService(id) {
    if (!confirm('Are you sure you want to delete this service?')) return;
    const res = await AppConfig.fetch(`/api/services/${id}`, { method: 'DELETE' });
    if (res && res.success) {
      AppConfig.showToast('Service deleted.', 'success');
      await this.loadServices();
    }
  },

  // ================= 5. PATIENTS DIRECTORY =================
  async loadPatients() {
    const tbody = document.getElementById('patients-table-body');
    const searchVal = document.getElementById('patients-search-input')?.value || '';
    let url = '/api/patients';
    if (searchVal) url += `?search=${encodeURIComponent(searchVal)}`;

    const res = await AppConfig.fetch(url);
    if (res && res.success) {
      this.patientsList = res.patients || [];
      if (this.patientsList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-8 text-slate-400">No registered patients found.</td></tr>`;
      } else {
        tbody.innerHTML = this.patientsList.map(pat => `
          <tr>
            <td class="font-bold text-slate-900">${pat.fullName}</td>
            <td class="text-slate-600 text-xs">${pat.email}</td>
            <td class="text-slate-800 font-mono text-xs">${pat.phone}</td>
            <td>${pat.age || '--'} yrs / ${pat.gender || 'Male'}</td>
            <td><span class="badge badge-sm badge-ghost font-bold text-red-600">${pat.bloodGroup || 'N/A'}</span></td>
            <td class="text-xs text-slate-400">${new Date(pat.createdAt).toLocaleDateString()}</td>
            <td class="text-right space-x-1">
              <button onclick="AdminApp.viewPatientHistory('${pat._id}')" class="btn btn-xs btn-outline btn-info">
                <i data-lucide="history" class="w-3.5 h-3.5"></i> Records
              </button>
              <button onclick="AdminApp.deletePatient('${pat._id}')" class="btn btn-xs btn-ghost text-error">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </td>
          </tr>
        `).join('');
      }
    }
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  },

  async viewPatientHistory(patientId) {
    const res = await AppConfig.fetch(`/api/patients/${patientId}`);
    if (res && res.success) {
      const { patient, appointments } = res;
      document.getElementById('patient-modal-title').textContent = `Patient: ${patient.fullName}`;
      const content = document.getElementById('patient-modal-content');
      content.innerHTML = `
        <div class="p-4 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div><span class="text-slate-400">Phone:</span> <strong class="text-slate-800">${patient.phone}</strong></div>
          <div><span class="text-slate-400">Email:</span> <span class="text-slate-800">${patient.email}</span></div>
          <div><span class="text-slate-400">Age:</span> <strong class="text-slate-800">${patient.age}</strong></div>
          <div><span class="text-slate-400">Gender:</span> <strong class="text-slate-800">${patient.gender}</strong></div>
        </div>

        <h4 class="font-bold text-sm text-slate-800 mt-4">Appointment Visit History (${appointments.length})</h4>
        <div class="max-h-60 overflow-y-auto space-y-2">
          ${appointments.length === 0 ? '<p class="text-xs text-slate-400">No appointments recorded for this patient.</p>' :
            appointments.map(a => `
              <div class="p-3 bg-white border border-slate-100 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span class="font-bold text-sky-800">${a.doctorName}</span> - <span class="text-slate-600">${a.reason}</span>
                  <p class="text-slate-400 text-[11px]">${a.appointmentDate} at ${a.appointmentTime}</p>
                </div>
                <div>${AdminApp.getStatusBadge(a.status)}</div>
              </div>
            `).join('')}
        </div>
      `;
      document.getElementById('patient-history-modal').showModal();
      if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    }
  },

  async deletePatient(id) {
    if (!confirm('Are you sure you want to remove this patient account?')) return;
    const res = await AppConfig.fetch(`/api/patients/${id}`, { method: 'DELETE' });
    if (res && res.success) {
      AppConfig.showToast('Patient removed.', 'success');
      await this.loadPatients();
      await this.loadStats();
    }
  },

  // ================= 6. INQUIRIES & MESSAGES =================
  async loadMessages() {
    const tbody = document.getElementById('messages-table-body');
    const res = await AppConfig.fetch('/api/contact');
    if (res && res.success) {
      this.messagesList = res.messages || [];
      if (this.messagesList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-slate-400">No contact messages received.</td></tr>`;
      } else {
        tbody.innerHTML = this.messagesList.map(msg => `
          <tr class="${msg.isRead ? '' : 'bg-amber-50/50 font-medium'}">
            <td>
              ${msg.isRead ? '<span class="badge badge-ghost badge-sm text-[10px]">Read</span>' : '<span class="badge badge-error text-white badge-sm font-bold text-[10px]">New</span>'}
            </td>
            <td>
              <div class="font-bold text-slate-900">${msg.name}</div>
            </td>
            <td class="max-w-xs">
              <div class="font-semibold text-slate-800 text-xs">${msg.subject || 'Inquiry'}</div>
              <div class="text-xs text-slate-600 mt-0.5 line-clamp-2">${msg.message}</div>
            </td>
            <td>
              <div class="text-xs font-mono text-slate-700">${msg.phone || 'N/A'}</div>
              <div class="text-xs text-slate-400">${msg.email}</div>
            </td>
            <td class="text-xs text-slate-400">${new Date(msg.createdAt).toLocaleDateString()}</td>
            <td class="text-right space-x-1">
              <button onclick="AdminApp.toggleMessageRead('${msg._id}', ${!msg.isRead})" class="btn btn-xs btn-outline ${msg.isRead ? 'btn-ghost' : 'btn-warning'}">
                ${msg.isRead ? 'Mark Unread' : 'Mark Read'}
              </button>
              <button onclick="AdminApp.deleteMessage('${msg._id}')" class="btn btn-xs btn-ghost text-error">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </td>
          </tr>
        `).join('');
      }
    }
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
  },

  async toggleMessageRead(id, isRead) {
    const res = await AppConfig.fetch(`/api/contact/${id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ isRead })
    });
    if (res && res.success) {
      await this.loadMessages();
      await this.loadStats();
    }
  },

  async deleteMessage(id) {
    if (!confirm('Delete this inquiry message?')) return;
    const res = await AppConfig.fetch(`/api/contact/${id}`, { method: 'DELETE' });
    if (res && res.success) {
      AppConfig.showToast('Message deleted', 'success');
      await this.loadMessages();
      await this.loadStats();
    }
  },

  // ================= 7. HOSPITAL SETTINGS CMS =================
  async loadSettingsForm() {
    const res = await AppConfig.fetch('/api/settings');
    if (res && res.success && res.settings) {
      const s = res.settings;
      document.getElementById('set-hospitalName').value = s.hospitalName || '';
      document.getElementById('set-tagline').value = s.tagline || '';
      document.getElementById('set-welcomeText').value = s.welcomeText || '';
      document.getElementById('set-phone').value = s.phone || '';
      document.getElementById('set-emergencyPhone').value = s.emergencyPhone || '';
      document.getElementById('set-whatsappNumber').value = s.whatsappNumber || '';
      document.getElementById('set-email').value = s.email || '';
      document.getElementById('set-address').value = s.address || '';
      document.getElementById('set-workingHours').value = s.workingHours || '';
      document.getElementById('set-emergencyHours').value = s.emergencyHours || '';
      document.getElementById('set-announcement').value = s.announcement || '';
      document.getElementById('set-announcementActive').checked = s.announcementActive !== false;
    }
  },

  setupModalsAndForms() {
    // Search Appointments
    document.getElementById('appointment-search-input')?.addEventListener('input', () => this.loadAppointments());
    document.getElementById('appointment-filter-status')?.addEventListener('change', () => this.loadAppointments());
    document.getElementById('appointment-filter-date')?.addEventListener('change', () => this.loadAppointments());
    document.getElementById('appointment-reset-filters')?.addEventListener('click', () => {
      document.getElementById('appointment-search-input').value = '';
      document.getElementById('appointment-filter-status').value = 'all';
      document.getElementById('appointment-filter-date').value = '';
      this.loadAppointments();
    });

    // Patient Search
    document.getElementById('patients-search-input')?.addEventListener('input', () => this.loadPatients());

    // Print Receipt in modal
    document.getElementById('app-print-receipt-btn')?.addEventListener('click', () => {
      if (this.currentModalApp) this.printAppointmentSlip(this.currentModalApp);
    });

    // Save Appointment Modal Form
    document.getElementById('appointment-status-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('app-modal-target-id').value;
      const status = document.getElementById('app-modal-status-select').value;
      const adminRemarks = document.getElementById('app-modal-remarks').value;

      const res = await AppConfig.fetch(`/api/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminRemarks })
      });

      if (res && res.success) {
        AppConfig.showToast('Appointment updated successfully!', 'success');
        document.getElementById('appointment-modal').close();
        await this.loadAppointments();
        await this.loadStats();
      } else {
        AppConfig.showToast(res.message || 'Error updating appointment', 'error');
      }
    });

    // Doctor Form Submission
    document.getElementById('doctor-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('doc-submit-btn');
      submitBtn.disabled = true;

      const id = document.getElementById('doc-id').value;
      const payload = {
        name: document.getElementById('doc-name').value,
        speciality: document.getElementById('doc-speciality').value,
        qualification: document.getElementById('doc-qualification').value,
        experience: document.getElementById('doc-experience').value,
        consultationFee: document.getElementById('doc-fee').value,
        roomNo: document.getElementById('doc-room').value,
        isActive: document.getElementById('doc-active').value === 'true',
        image: document.getElementById('doc-image').value,
        bio: document.getElementById('doc-bio').value
      };

      const url = id ? `/api/doctors/${id}` : '/api/doctors';
      const method = id ? 'PUT' : 'POST';

      const res = await AppConfig.fetch(url, {
        method,
        body: JSON.stringify(payload)
      });

      if (res && res.success) {
        AppConfig.showToast(res.message || 'Doctor saved successfully!', 'success');
        document.getElementById('doctor-modal').close();
        await this.loadDoctors();
        await this.loadStats();
      } else {
        AppConfig.showToast(res.message || 'Failed to save doctor', 'error');
      }
      submitBtn.disabled = false;
    });

    // Service Form Submission
    document.getElementById('service-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('srv-submit-btn');
      submitBtn.disabled = true;

      const id = document.getElementById('srv-id').value;
      const payload = {
        title: document.getElementById('srv-title').value,
        category: document.getElementById('srv-category').value,
        icon: document.getElementById('srv-icon').value,
        description: document.getElementById('srv-description').value,
        isFeatured: document.getElementById('srv-featured').checked
      };

      const url = id ? `/api/services/${id}` : '/api/services';
      const method = id ? 'PUT' : 'POST';

      const res = await AppConfig.fetch(url, {
        method,
        body: JSON.stringify(payload)
      });

      if (res && res.success) {
        AppConfig.showToast(res.message || 'Service saved successfully!', 'success');
        document.getElementById('service-modal').close();
        await this.loadServices();
      } else {
        AppConfig.showToast(res.message || 'Failed to save service', 'error');
      }
      submitBtn.disabled = false;
    });

    // Hospital Settings Form Submission
    document.getElementById('hospital-settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const saveBtn = document.getElementById('save-settings-btn');
      saveBtn.disabled = true;
      saveBtn.innerHTML = `<span class="loading loading-spinner loading-xs"></span> Saving...`;

      const payload = {
        hospitalName: document.getElementById('set-hospitalName').value,
        tagline: document.getElementById('set-tagline').value,
        welcomeText: document.getElementById('set-welcomeText').value,
        phone: document.getElementById('set-phone').value,
        emergencyPhone: document.getElementById('set-emergencyPhone').value,
        whatsappNumber: document.getElementById('set-whatsappNumber').value,
        email: document.getElementById('set-email').value,
        address: document.getElementById('set-address').value,
        workingHours: document.getElementById('set-workingHours').value,
        emergencyHours: document.getElementById('set-emergencyHours').value,
        announcement: document.getElementById('set-announcement').value,
        announcementActive: document.getElementById('set-announcementActive').checked
      };

      const res = await AppConfig.fetch('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      if (res && res.success) {
        AppConfig.showToast('Hospital CMS settings updated and published live!', 'success');
      } else {
        AppConfig.showToast(res.message || 'Failed to update settings', 'error');
      }
      saveBtn.disabled = false;
      saveBtn.innerHTML = `<i data-lucide="save" class="w-4 h-4 mr-1"></i> Save Hospital Settings`;
      if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    });

    // Admin Change Password Form
    document.getElementById('change-admin-password-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentPassword = document.getElementById('admin-curr-pass').value;
      const newPassword = document.getElementById('admin-new-pass').value;
      const confirmPassword = document.getElementById('admin-conf-pass').value;

      if (newPassword !== confirmPassword) {
        AppConfig.showToast('New passwords do not match!', 'error');
        return;
      }

      const res = await AppConfig.fetch('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (res && res.success) {
        AppConfig.showToast('Super Admin password changed successfully!', 'success');
        document.getElementById('change-admin-password-form').reset();
      } else {
        AppConfig.showToast(res.message || 'Failed to change password.', 'error');
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init();
});
