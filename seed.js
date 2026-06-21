const { faker } = require('@faker-js/faker');
const db = require('./db');

const DEPARTMENTS = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Emergency', 'Dermatology', 'Oncology', 'ENT', 'Endocrinology', 'Psychiatry'];
const BLOOD_TYPES = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];
const PATIENT_STATUSES = ['active', 'inactive', 'critical'];
const DIAGNOSES = ['Hypertension', 'Migraine', 'Asthma', 'Arthritis', 'Arrhythmia', 'Fracture', "Parkinson's", 'Heart Failure', 'Diabetes Type 2', 'Anxiety', 'Bronchitis', 'Lower Back Pain', 'Eczema', 'Thyroid Disorder', 'Depression'];
const APT_TYPES = ['Consultation', 'Follow-up', 'Procedure', 'Emergency', 'Check-up'];
const APT_STATUSES = ['confirmed', 'scheduled', 'in-progress', 'completed', 'cancelled', 'no-show'];
const DOCTOR_STATUSES = ['available', 'on-call', 'in-surgery', 'off-duty'];
const INV_CATEGORIES = ['Antibiotics', 'Analgesics', 'Cardiovascular', 'Vaccines', 'PPE', 'Endocrine', 'Equipment', 'Surgical Supplies'];
const SUPPLIERS = ['PharmaCo', 'MediSupply', 'HealthDist', 'VaxGlobal', 'SafeGear', 'BioMed Direct', 'CarePlus Supplies'];
const RECORD_TYPES = ['Lab Results', 'Prescription', 'MRI Scan', 'X-Ray', 'Surgery Notes', 'ECG Report', 'CT Scan', 'Ultrasound'];
const INVOICE_STATUSES = ['paid', 'pending', 'overdue'];
const PAYMENT_METHODS = ['Insurance', 'Self-pay', 'Medicare'];
const CLINIC_TYPES = ['General Hospital', 'Specialty Clinic', 'Diagnostic Center', 'Urgent Care', 'Outpatient Clinic'];

function randFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randDateBetween(start, end) {
  const s = start.getTime(), e = end.getTime();
  return new Date(s + Math.random() * (e - s));
}
function fmtDate(d) { return d.toISOString().slice(0, 10); }

function run() {
  console.log('Clearing existing data...');
  db.clearAll();

  // ── CLINICS (300-500) ──
  console.log('Seeding clinics...');
  const clinicCount = randInt(300, 500);
  const clinics = [];
  for (let i = 0; i < clinicCount; i++) {
    clinics.push({
      name: faker.company.name() + ' ' + randFrom(CLINIC_TYPES),
      type: randFrom(CLINIC_TYPES),
      city: faker.location.city(),
      country: faker.location.country(),
      address: faker.location.streetAddress(),
      phone: faker.phone.number(),
      email: faker.internet.email().toLowerCase(),
      departments: faker.helpers.arrayElements(DEPARTMENTS, randInt(2, 6)),
      bedsTotal: randInt(20, 400),
      bedsOccupied: 0,
      status: randFrom(['active', 'active', 'active', 'inactive']),
    });
  }
  clinics.forEach(c => { c.bedsOccupied = randInt(0, c.bedsTotal); });
  const savedClinics = db.insertMany('clinics', clinics);

  // ── DOCTORS (300-500) ──
  console.log('Seeding doctors...');
  const doctorCount = randInt(300, 500);
  const doctors = [];
  for (let i = 0; i < doctorCount; i++) {
    const clinic = randFrom(savedClinics);
    doctors.push({
      name: 'Dr. ' + faker.person.fullName(),
      specialty: randFrom(DEPARTMENTS),
      email: faker.internet.email().toLowerCase(),
      phone: faker.phone.number(),
      clinicId: clinic.id,
      clinicName: clinic.name,
      yearsExperience: randInt(1, 35),
      rating: (Math.random() * 1.5 + 3.5).toFixed(1),
      patientsCount: randInt(10, 250),
      status: randFrom(DOCTOR_STATUSES),
    });
  }
  const savedDoctors = db.insertMany('doctors', doctors);

  // ── PATIENTS (300-500) ──
  console.log('Seeding patients...');
  const patientCount = randInt(300, 500);
  const patients = [];
  for (let i = 0; i < patientCount; i++) {
    const isFemale = Math.random() > 0.5;
    const clinic = randFrom(savedClinics);
    patients.push({
      name: faker.person.fullName({ sex: isFemale ? 'female' : 'male' }),
      age: randInt(1, 95),
      gender: isFemale ? 'F' : 'M',
      email: faker.internet.email().toLowerCase(),
      phone: faker.phone.number(),
      department: randFrom(DEPARTMENTS),
      diagnosis: randFrom(DIAGNOSES),
      bloodType: randFrom(BLOOD_TYPES),
      clinicId: clinic.id,
      clinicName: clinic.name,
      address: faker.location.streetAddress() + ', ' + faker.location.city(),
      insurance: randFrom(['BlueCross', 'NHIF', 'MediCare Plus', 'Self-pay', 'AXA Health']),
      lastVisit: fmtDate(randDateBetween(new Date(2025, 0, 1), new Date(2026, 5, 18))),
      status: randFrom(PATIENT_STATUSES),
      notes: Math.random() > 0.7 ? faker.lorem.sentence() : '',
    });
  }
  const savedPatients = db.insertMany('patients', patients);

  // ── APPOINTMENTS (300-500) ──
  console.log('Seeding appointments...');
  const aptCount = randInt(300, 500);
  const appointments = [];
  for (let i = 0; i < aptCount; i++) {
    const patient = randFrom(savedPatients);
    const doctor = randFrom(savedDoctors);
    const date = randDateBetween(new Date(2026, 4, 1), new Date(2026, 7, 30));
    const hour = randInt(8, 19);
    const minute = randFrom([0, 15, 30, 45]);
    appointments.push({
      patientId: patient.id,
      patientName: patient.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      department: doctor.specialty,
      date: fmtDate(date),
      time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      type: randFrom(APT_TYPES),
      duration: randFrom([30, 45, 60, 90]),
      status: randFrom(APT_STATUSES),
      notes: Math.random() > 0.8 ? faker.lorem.sentence() : '',
    });
  }
  db.insertMany('appointments', appointments);

  // ── INVOICES / BILLING (300-500) ──
  console.log('Seeding invoices...');
  const invoiceCount = randInt(300, 500);
  const invoices = [];
  for (let i = 0; i < invoiceCount; i++) {
    const patient = randFrom(savedPatients);
    const doctor = randFrom(savedDoctors);
    invoices.push({
      invoiceNumber: 'INV-' + faker.string.alphanumeric({ length: 8, casing: 'upper' }),
      patientId: patient.id,
      patientName: patient.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      service: faker.helpers.arrayElement(['Consultation', 'MRI Scan & Report', 'Cardiac Workup', 'Lab Panel', 'Surgery', 'Physical Therapy', 'Vaccination', 'X-Ray']),
      date: fmtDate(randDateBetween(new Date(2025, 6, 1), new Date(2026, 5, 18))),
      amount: Number((Math.random() * 5000 + 50).toFixed(2)),
      paymentMethod: randFrom(PAYMENT_METHODS),
      status: randFrom(INVOICE_STATUSES),
    });
  }
  db.insertMany('invoices', invoices);

  // ── INVENTORY (300-500) ──
  console.log('Seeding inventory...');
  const invCount = randInt(300, 500);
  const inventory = [];
  for (let i = 0; i < invCount; i++) {
    const max = randInt(200, 6000);
    const qty = randInt(0, max);
    const status = qty === 0 ? 'out-of-stock' : qty < max * 0.25 ? 'low-stock' : 'in-stock';
    inventory.push({
      name: faker.commerce.productName(),
      category: randFrom(INV_CATEGORIES),
      sku: faker.string.alphanumeric({ length: 6, casing: 'upper' }),
      quantity: qty,
      maxStock: max,
      expiry: fmtDate(randDateBetween(new Date(2026, 5, 1), new Date(2028, 0, 1))),
      unitPrice: Number((Math.random() * 50 + 0.05).toFixed(2)),
      supplier: randFrom(SUPPLIERS),
      status,
    });
  }
  db.insertMany('inventory', inventory);

  // ── MEDICAL RECORDS (300-500) ──
  console.log('Seeding medical records...');
  const recCount = randInt(300, 500);
  const records = [];
  for (let i = 0; i < recCount; i++) {
    const patient = randFrom(savedPatients);
    const doctor = randFrom(savedDoctors);
    records.push({
      recordCode: 'REC-' + faker.string.numeric(6),
      patientId: patient.id,
      patientName: patient.name,
      type: randFrom(RECORD_TYPES),
      doctorId: doctor.id,
      doctorName: doctor.name,
      date: fmtDate(randDateBetween(new Date(2025, 0, 1), new Date(2026, 5, 18))),
      sizeKb: randInt(50, 50000),
      status: randFrom(['reviewed', 'pending']),
    });
  }
  db.insertMany('records', records);

  // ── NOTIFICATIONS (40) ──
  console.log('Seeding notifications...');
  const notifTemplates = [
    { icon: 'ti-alert-triangle', title: 'Low Stock Alert', color: '#92400e', bg: '#fef3c7' },
    { icon: 'ti-calendar-check', title: 'Appointment Confirmed', color: '#065f46', bg: '#d1fae5' },
    { icon: 'ti-user-plus', title: 'New Patient Registered', color: '#1d4ed8', bg: '#dbeafe' },
    { icon: 'ti-currency-dollar', title: 'Payment Received', color: '#5b21b6', bg: '#ede9fe' },
    { icon: 'ti-file-invoice', title: 'Overdue Invoice', color: '#991b1b', bg: '#fee2e2' },
  ];
  const notifications = [];
  for (let i = 0; i < 40; i++) {
    const t = randFrom(notifTemplates);
    notifications.push({
      icon: t.icon, title: t.title, color: t.color, bg: t.bg,
      message: faker.lorem.sentence(),
      unread: i < 8,
      time: fmtDate(randDateBetween(new Date(2026, 5, 1), new Date(2026, 5, 18))),
    });
  }
  db.insertMany('notifications', notifications);

  // ── DEFAULT USER ──
  db.insertMany('users', [{
    name: 'Dr. Roberts', email: 'admin@medsync.app', password: 'admin123',
    role: 'Admin', department: 'Cardiology'
  }]);

  console.log('Done seeding:');
  console.log('  clinics:', savedClinics.length);
  console.log('  doctors:', savedDoctors.length);
  console.log('  patients:', savedPatients.length);
  console.log('  appointments:', appointments.length);
  console.log('  invoices:', invoices.length);
  console.log('  inventory:', inventory.length);
  console.log('  records:', records.length);
  console.log('  notifications:', notifications.length);
}

run();
