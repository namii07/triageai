require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete ALL existing admin users to start fresh
    await User.deleteMany({ email: { $in: ['admin@gov.in', 'infra@gov.in'] } });
    console.log('Cleared old admin accounts');

    const superAdmin = new User({
      name: 'Super Admin',
      email: 'admin@gov.in',
      password: await bcrypt.hash('admin123', 10),
      role: 'super_admin',
      department: 'All'
    });
    await superAdmin.save();
    console.log('Super Admin created: admin@gov.in / admin123');

    const deptAdmin = new User({
      name: 'Infrastructure Admin',
      email: 'infra@gov.in',
      password: await bcrypt.hash('infra123', 10),
      role: 'department_admin',
      department: 'Infrastructure'
    });
    await deptAdmin.save();
    console.log('Dept Admin created: infra@gov.in / infra123');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

createAdmin();
