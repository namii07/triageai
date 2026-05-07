require('dotenv').config();
const bcrypt        = require('bcryptjs');
const { connectDB } = require('./config/db');
const userRepo      = require('./repositories/userRepository');

const seed = async () => {
  try {
    await connectDB();

    const admins = [
      {
        name:       'Super Admin',
        email:      'admin@gov.in',
        password:   await bcrypt.hash('admin123', 12),
        role:       'super_admin',
        department: 'All'
      },
      {
        name:       'Infrastructure Admin',
        email:      'infra@gov.in',
        password:   await bcrypt.hash('infra123', 12),
        role:       'department_admin',
        department: 'Infrastructure'
      }
    ];

    for (const data of admins) {
      const [, created] = await userRepo.upsert(data);
      console.log(`${created ? 'Created' : 'Updated'}: ${data.email}`);
    }

    console.log('\nAdmin accounts ready:');
    console.log('  Super Admin : admin@gov.in / admin123');
    console.log('  Dept Admin  : infra@gov.in / infra123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
