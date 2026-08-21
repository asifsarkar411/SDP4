const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Admin = require('./models/Admin');
const Doctor = require('./models/Doctor');
const Service = require('./models/Service');
const HospitalSettings = require('./models/HospitalSettings');

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('❌ MONGODB_URI environment variable is missing!');
      return;
    }

    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to MongoDB for seeding check.');
    }

    // 1. Seed Super Admin
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      const superAdmin = new Admin({
        username: 'admin',
        email: 'admin@healthcare.com',
        password: hashedPassword,
        fullName: 'Super Admin',
        role: 'superadmin'
      });
      await superAdmin.save();
      console.log('👑 Default Admin created: admin@healthcare.com / admin123');
    }

    // 2. Seed Hospital Settings
    const settingsCount = await HospitalSettings.countDocuments();
    if (settingsCount === 0) {
      const defaultSettings = new HospitalSettings({
        hospitalName: 'HEALTH CARE HOSPITAL',
        tagline: 'Your Journey to Wellness Starts Here. Your Health, Our Priority.',
        welcomeText: 'Welcome to HEALTH CARE HOSPITAL, where your family’s health is our highest calling. We provide outstanding medical care in a supportive and comfortable environment. Your well-being is our priority, and we’re here for you every step of the way.',
        phone: '+880 1700-000000',
        emergencyPhone: '+880 1800-999999',
        whatsappNumber: '8801700000000',
        email: 'info@healthcarehospital.com',
        address: '123 Health St, Medical City, Dhaka, Bangladesh',
        workingHours: 'Mon - Sun: 8:00 AM - 10:00 PM',
        emergencyHours: '24/7/365 Non-Stop Emergency Care',
        statsPatients: '10,000+',
        statsDoctors: '50+',
        statsExperience: '20+',
        statsBeds: '150+',
        announcement: 'Welcome to HEALTH CARE HOSPITAL! Online Doctor Appointments & 24/7 Emergency Services are available.',
        announcementActive: true,
        socialFacebook: 'https://facebook.com',
        socialTwitter: 'https://twitter.com',
        socialInstagram: 'https://instagram.com',
        socialLinkedin: 'https://linkedin.com'
      });
      await defaultSettings.save();
      console.log('🏥 Default Hospital Settings initialized.');
    }

    // 3. Seed Doctors
    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      const sampleDoctors = [
        {
          name: 'Dr. SM Ferdous Ahmmed',
          speciality: 'Cardiology',
          qualification: 'MBBS, FCPS, MD (Cardiology), Dhaka Medical College',
          experience: '12+ Years',
          consultationFee: 1200,
          image: './src/WhatsApp Image 2025-10-29 at 23.20.33_41ae1a97.jpg',
          bio: 'Specialist in clinical and interventional cardiology with extensive expertise in heart failure, coronary interventions, and hypertension.',
          availableDays: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          timeSlots: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '17:00', '17:30', '18:00', '18:30'],
          roomNo: 'Room 301 (Cardiology Wing)',
          isActive: true
        },
        {
          name: 'Dr. Kazi Mahfuza Hoque',
          speciality: 'Pediatrics',
          qualification: 'MBBS, DCH, FCPS (Pediatrics), Sir Salimullah Medical College',
          experience: '9+ Years',
          consultationFee: 1000,
          image: 'https://images.unsplash.com/photo-1594824813627-8149e390c587?w=400&auto=format&fit=crop&q=80',
          bio: 'Dedicated child specialist caring for neonates, infants, and adolescents with compassion and modern medical protocols.',
          availableDays: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday'],
          timeSlots: ['10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'],
          roomNo: 'Room 205 (Child Care Wing)',
          isActive: true
        },
        {
          name: 'Dr. Sadia Rahman',
          speciality: 'Orthopedics',
          qualification: 'MBBS, MS (Orthopedic Surgery), National Institute of Traumatology',
          experience: '10+ Years',
          consultationFee: 1100,
          image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80',
          bio: 'Consultant orthopedic surgeon specializing in joint replacements, trauma management, and sports injury recovery.',
          availableDays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          timeSlots: ['09:00', '09:30', '10:00', '10:30', '15:00', '15:30', '16:00', '16:30'],
          roomNo: 'Room 402 (Orthopedic Dept)',
          isActive: true
        },
        {
          name: 'Dr. Bikash Ray',
          speciality: 'Neurology',
          qualification: 'MBBS, MD (Neurology), Bangabandhu Sheikh Mujib Medical University',
          experience: '8+ Years',
          consultationFee: 1200,
          image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80',
          bio: 'Expert in stroke rehabilitation, epilepsy management, headache disorders, and peripheral nerve conditions.',
          availableDays: ['Saturday', 'Monday', 'Wednesday', 'Thursday'],
          timeSlots: ['11:00', '11:30', '12:00', '16:00', '16:30', '17:00', '17:30'],
          roomNo: 'Room 308 (Neurosciences)',
          isActive: true
        },
        {
          name: 'Dr. Redwan Arnob',
          speciality: 'General & Laparoscopic Surgery',
          qualification: 'MBBS, FCPS (Surgery), MRCS (Edin)',
          experience: '7+ Years',
          consultationFee: 1000,
          image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&auto=format&fit=crop&q=80',
          bio: 'Skilled surgeon performing minimally invasive laparoscopic procedures, hernia repairs, and emergency trauma surgery.',
          availableDays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          timeSlots: ['09:00', '09:30', '10:00', '14:00', '14:30', '15:00', '18:00'],
          roomNo: 'Room 110 (Surgical Wing)',
          isActive: true
        }
      ];

      await Doctor.insertMany(sampleDoctors);
      console.log('🩺 Sample Doctors seeded successfully.');
    }

    // 4. Seed Services
    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      const sampleServices = [
        {
          title: '24/7 Emergency Care',
          description: 'Our emergency department is fully staffed with critical care doctors and life-support ambulances 24 hours a day.',
          icon: 'alert-triangle',
          category: 'Emergency',
          isFeatured: true
        },
        {
          title: 'Heart & Vascular (Cardiology)',
          description: 'Advanced ECG, 2D Echo, Angiogram, and ICU facilities for complete cardiovascular diagnosis and treatment.',
          icon: 'heart-pulse',
          category: 'Specialty',
          isFeatured: true
        },
        {
          title: 'Pediatrics & Neonatal Care',
          description: 'Comprehensive compassionate care for newborns, children, and teenagers with specialized NICU & PICU.',
          icon: 'baby',
          category: 'Specialty',
          isFeatured: true
        },
        {
          title: 'Orthopedics & Joint Surgery',
          description: 'Modern bone fracture care, arthroscopy, joint replacement, spine surgery, and physiotherapy rehabilitation.',
          icon: 'bone',
          category: 'Specialty',
          isFeatured: true
        },
        {
          title: 'Neurology & Brain Sciences',
          description: 'Specialized diagnostic neurology, EEG, EMG, and comprehensive neurological rehabilitation therapies.',
          icon: 'brain',
          category: 'Specialty',
          isFeatured: true
        },
        {
          title: 'Advanced Diagnostic Laboratory & MRI',
          description: 'State-of-the-art MRI 3.0T, 128-Slice CT scan, digital X-Ray, ultrasonography, and fully automated pathology lab.',
          icon: 'scan',
          category: 'Diagnostic',
          isFeatured: true
        }
      ];

      await Service.insertMany(sampleServices);
      console.log('💊 Sample Services seeded successfully.');
    }

  } catch (error) {
    console.error('❌ Seeding error:', error.message);
  }
};

// If run directly via `node seed.js`
if (require.main === module) {
  seedDatabase().then(() => {
    console.log('🎉 Seeding completed.');
    process.exit(0);
  });
}

module.exports = seedDatabase;
