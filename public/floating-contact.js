// Floating Contact & Quick Inquiry Widget for HEALTH CARE HOSPITAL

(function() {
  function initFloatingContact() {
    if (document.getElementById('hch-floating-contact')) return;

    const container = document.createElement('div');
    container.id = 'hch-floating-contact';
    container.className = 'floating-contact-container';

    container.innerHTML = `
      <button type="button" id="hch-fab-main" class="floating-main-btn" aria-label="Contact Hospital" title="Quick Support & Emergency">
        <div class="pulse-ring"></div>
        <i data-lucide="headset" id="hch-fab-icon-open" class="w-7 h-7"></i>
        <i data-lucide="x" id="hch-fab-icon-close" class="w-7 h-7 hidden"></i>
      </button>

      <div class="floating-options" id="hch-fab-options">
        
        <!-- Emergency Hotline -->
        <div class="floating-item">
          <span class="floating-item-label">24/7 Emergency Hotline</span>
          <a id="fab-emergency-link" href="tel:+8801800999999" class="floating-item-btn btn-emergency" title="Emergency Call">
            <i data-lucide="phone-call" class="w-5 h-5"></i>
          </a>
        </div>

        <!-- WhatsApp Direct Chat -->
        <div class="floating-item">
          <span class="floating-item-label">Chat on WhatsApp</span>
          <a id="fab-whatsapp-link" href="https://wa.me/8801700000000?text=Hello%20HEALTH%20CARE%20HOSPITAL,%20I%20would%20like%20to%20inquire%20about%20doctor%20appointments." target="_blank" rel="noopener noreferrer" class="floating-item-btn btn-whatsapp" title="WhatsApp Chat">
            <i data-lucide="message-circle" class="w-5 h-5"></i>
          </a>
        </div>

        <!-- General Phone Call -->
        <div class="floating-item">
          <span class="floating-item-label">Hospital Helpdesk</span>
          <a id="fab-call-link" href="tel:+8801700000000" class="floating-item-btn btn-call" title="Call Hospital">
            <i data-lucide="phone" class="w-5 h-5"></i>
          </a>
        </div>

        <!-- Send Message / Inquiry Modal Trigger -->
        <div class="floating-item">
          <span class="floating-item-label">Send Message / Inquiry</span>
          <button type="button" id="fab-inquiry-btn" class="floating-item-btn btn-message" title="Send Inquiry">
            <i data-lucide="mail" class="w-5 h-5"></i>
          </button>
        </div>

        <!-- Quick Book Appointment -->
        <div class="floating-item">
          <span class="floating-item-label">Book Appointment</span>
          <a href="dashboard.html" class="floating-item-btn btn-appointment" title="Book Appointment">
            <i data-lucide="calendar" class="w-5 h-5"></i>
          </a>
        </div>

      </div>
    `;

    document.body.appendChild(container);

    // Create Modal for Quick Inquiry
    const modal = document.createElement('dialog');
    modal.id = 'hch-inquiry-modal';
    modal.className = 'modal modal-bottom sm:modal-middle';
    modal.innerHTML = `
      <div class="modal-box bg-white text-gray-800 rounded-2xl shadow-2xl p-6 border border-gray-100">
        <form method="dialog">
          <button class="btn btn-sm btn-circle btn-ghost absolute right-4 top-4">✕</button>
        </form>
        <div class="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
          <div class="p-3 bg-primary/10 rounded-xl text-primary">
            <i data-lucide="message-square" class="w-6 h-6"></i>
          </div>
          <div>
            <h3 class="font-bold text-xl text-gray-800">Contact HEALTH CARE HOSPITAL</h3>
            <p class="text-xs text-gray-500">Send us a direct inquiry or feedback</p>
          </div>
        </div>

        <form id="hch-inquiry-form" class="space-y-3">
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold text-xs text-gray-600">Your Full Name *</span></label>
            <input type="text" id="inq-name" required placeholder="e.g. John Doe" class="input input-bordered input-sm w-full bg-gray-50 focus:bg-white" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold text-xs text-gray-600">Email Address *</span></label>
              <input type="email" id="inq-email" required placeholder="you@email.com" class="input input-bordered input-sm w-full bg-gray-50 focus:bg-white" />
            </div>
            <div class="form-control">
              <label class="label py-1"><span class="label-text font-semibold text-xs text-gray-600">Phone Number</span></label>
              <input type="tel" id="inq-phone" placeholder="01XXXXXXXXX" class="input input-bordered input-sm w-full bg-gray-50 focus:bg-white" />
            </div>
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold text-xs text-gray-600">Subject</span></label>
            <input type="text" id="inq-subject" placeholder="e.g. Doctor availability, test prices..." class="input input-bordered input-sm w-full bg-gray-50 focus:bg-white" />
          </div>
          <div class="form-control">
            <label class="label py-1"><span class="label-text font-semibold text-xs text-gray-600">Message *</span></label>
            <textarea id="inq-message" required rows="3" placeholder="How can we help you today?" class="textarea textarea-bordered textarea-sm w-full bg-gray-50 focus:bg-white"></textarea>
          </div>
          <div class="modal-action mt-4">
            <button type="submit" id="inq-submit-btn" class="btn btn-primary btn-sm w-full text-white shadow-lg">
              <i data-lucide="send" class="w-4 h-4 mr-1"></i> Send Inquiry
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    `;
    document.body.appendChild(modal);

    // Toggle FAB
    const mainBtn = document.getElementById('hch-fab-main');
    const openIcon = document.getElementById('hch-fab-icon-open');
    const closeIcon = document.getElementById('hch-fab-icon-close');

    mainBtn.addEventListener('click', () => {
      container.classList.toggle('active');
      const isActive = container.classList.contains('active');
      openIcon.classList.toggle('hidden', isActive);
      closeIcon.classList.toggle('hidden', !isActive);
      if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    });

    // Inquiry Modal open
    document.getElementById('fab-inquiry-btn')?.addEventListener('click', () => {
      container.classList.remove('active');
      openIcon.classList.remove('hidden');
      closeIcon.classList.add('hidden');
      modal.showModal();
    });

    // Form submit
    document.getElementById('hch-inquiry-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('inq-submit-btn');
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="loading loading-spinner loading-xs"></span> Sending...`;

      const payload = {
        name: document.getElementById('inq-name').value,
        email: document.getElementById('inq-email').value,
        phone: document.getElementById('inq-phone').value,
        subject: document.getElementById('inq-subject').value,
        message: document.getElementById('inq-message').value
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.success) {
          if (typeof AppConfig !== 'undefined') {
            AppConfig.showToast('Message sent! Our reception will contact you shortly.', 'success');
          } else {
            alert('Message sent successfully!');
          }
          document.getElementById('hch-inquiry-form').reset();
          modal.close();
        } else {
          alert(data.message || 'Error sending inquiry.');
        }
      } catch (err) {
        alert('Could not send message. Please check internet connection.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i data-lucide="send" class="w-4 h-4 mr-1"></i> Send Inquiry`;
        if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
      }
    });

    // Update WhatsApp & Hotline URLs from settings
    function updateFabContactInfo() {
      if (window.HOSPITAL_SETTINGS) {
        const s = window.HOSPITAL_SETTINGS;
        if (s.emergencyPhone) {
          document.getElementById('fab-emergency-link').href = `tel:${s.emergencyPhone.replace(/\s+/g, '')}`;
        }
        if (s.phone) {
          document.getElementById('fab-call-link').href = `tel:${s.phone.replace(/\s+/g, '')}`;
        }
        if (s.whatsappNumber) {
          const cleanNum = s.whatsappNumber.replace(/[^0-9]/g, '');
          document.getElementById('fab-whatsapp-link').href = `https://wa.me/${cleanNum}?text=Hello%20HEALTH%20CARE%20HOSPITAL,%20I%20would%20like%20to%20inquire%20about%20doctor%20appointments.`;
        }
      }
    }

    updateFabContactInfo();
    setTimeout(updateFabContactInfo, 1000);

    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFloatingContact);
  } else {
    initFloatingContact();
  }
})();
