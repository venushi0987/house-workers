const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const adminEmail = 'admin@suwacare.lk';
    let admin = await User.findOne({ email: adminEmail });
    
    if (admin) {
      console.log('Admin already exists. Updating role to admin...');
      admin.role = 'admin';
      await admin.save();
      console.log('Admin updated successfully.');
    } else {
      console.log('Creating new admin...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('adminpassword', salt);

      admin = new User({
        firstName: 'System',
        lastName: 'Admin',
        email: adminEmail,
        phone: '0771234567',
        password: hashedPassword,
        role: 'admin',
        location: 'Colombo',
        category: 'other',
        isVerified: 'approved'
      });

      await admin.save();
      console.log('Admin user seeded successfully!');
    }

    mongoose.disconnect();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

createAdmin();
