require('dotenv').config();
const bcrypt        = require('bcryptjs');
const { connectDB } = require('./config/db');
const userRepo      = require('./repositories/userRepository');

const seed = async () => {
  try {
    await connectDB();

    const admin = {
      name:       'Super Admin',
      email:      'admin@gov.in',
      password:   await bcrypt.hash('admin123', 12),
      role:       'super_admin',
      department: 'All'
    };

    const [, created] = await userRepo.upsert(admin);
    console.log(`${created ? 'Created' : 'Updated'} admin@gov.in`);
    process.exit(0);
  } catch (err) {
    console.error('Temp admin seed error:', err.message || err);
    process.exit(1);
  }
};

seed();
