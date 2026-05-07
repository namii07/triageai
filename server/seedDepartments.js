require('dotenv').config();
const { connectDB }  = require('./config/db');
const Department     = require('./models/Department');

const DEPARTMENTS = [
  { name: 'Infrastructure', code: 'INFRA',    description: 'Roads, bridges, public works',         headEmail: 'infra@gov.in' },
  { name: 'Healthcare',     code: 'HEALTH',   description: 'Hospitals, clinics, public health',    headEmail: 'health@gov.in' },
  { name: 'Education',      code: 'EDU',      description: 'Schools, colleges, scholarships',      headEmail: 'edu@gov.in' },
  { name: 'Transport',      code: 'TRANS',    description: 'Public transport, traffic management', headEmail: 'transport@gov.in' },
  { name: 'Utilities',      code: 'UTIL',     description: 'Water, electricity, sanitation',       headEmail: 'utilities@gov.in' },
  { name: 'General',        code: 'GEN',      description: 'General public grievances',            headEmail: 'general@gov.in' }
];

const seed = async () => {
  try {
    await connectDB();

    for (const dept of DEPARTMENTS) {
      const [, created] = await Department.upsert(dept, { conflictFields: ['code'] });
      console.log(`${created ? 'Created' : 'Updated'}: ${dept.name}`);
    }

    console.log('\nDepartments seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
