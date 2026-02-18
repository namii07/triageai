require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existingAdmin = await User.findOne({ email: 'admin@gov.in' });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admin = new User({
      name: 'Super Admin',
      email: 'admin@gov.in',
      password: hashedPassword,
      role: 'super_admin',
      department: 'All'
    });

    await admin.save();
    console.log('Super Admin user created successfully');
    console.log('Email: admin@gov.in');
    console.log('Password: admin123');
    console.log('Role: super_admin');
    console.log('Please change the password after first login');

    const deptAdmin = new User({
      name: 'Infrastructure Admin',
      email: 'infra@gov.in',
      password: await bcrypt.hash('infra123', 10),
      role: 'department_admin',
      department: 'Infrastructure'
    });

    await deptAdmin.save();
    console.log('\nDepartment Admin created:');
    console.log('Email: infra@gov.in');
    console.log('Password: infra123');
    console.log('Department: Infrastructure');

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();
