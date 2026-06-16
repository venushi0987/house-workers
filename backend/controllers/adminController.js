const User = require('../models/User');
const JobPost = require('../models/JobPost');
const bcrypt = require('bcryptjs');

// Helper to check if requester is admin
const verifyAdmin = (req) => {
  return req.user && req.user.role === 'admin';
};

// 1. Get all users (Workers, Customers, Admins)
exports.getAllUsers = async (req, res) => {
  try {
    if (!verifyAdmin(req)) {
      return res.status(403).json({ message: 'Forbidden: Admin access only' });
    }

    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Create a User (Admin option to add worker or customer directly)
exports.createUser = async (req, res) => {
  try {
    if (!verifyAdmin(req)) {
      return res.status(403).json({ message: 'Forbidden: Admin access only' });
    }

    const { firstName, lastName, email, phone, location, role, category, experiences, password } = req.body;

    if (!firstName || !lastName || !email || !phone || !location || !role || !password) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      firstName,
      lastName,
      email,
      phone,
      location,
      role,
      category: category || 'other',
      experiences: experiences || '',
      password: hashedPassword,
      isVerified: role === 'worker' ? 'approved' : 'unverified'
    });

    await newUser.save();

    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      message: 'User created successfully by Admin',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Update User details (By Admin)
exports.updateUser = async (req, res) => {
  try {
    if (!verifyAdmin(req)) {
      return res.status(403).json({ message: 'Forbidden: Admin access only' });
    }

    const { id } = req.params;
    const { firstName, lastName, email, phone, location, role, category, experiences, isVerified } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Update fields
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (email !== undefined) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (location !== undefined) user.location = location;
    if (role !== undefined) user.role = role;
    if (category !== undefined) user.category = category;
    if (experiences !== undefined) user.experiences = experiences;
    if (isVerified !== undefined) user.isVerified = isVerified;

    await user.save();

    const updatedUser = user.toObject();
    delete updatedUser.password;

    res.status(200).json({
      message: 'User updated successfully!',
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Delete User (By Admin)
exports.deleteUser = async (req, res) => {
  try {
    if (!verifyAdmin(req)) {
      return res.status(403).json({ message: 'Forbidden: Admin access only' });
    }

    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // If it's a customer, clean up their job posts too
    if (user.role === 'customer') {
      await JobPost.deleteMany({ customer: id });
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({ message: `User ${user.firstName} ${user.lastName} deleted successfully.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
