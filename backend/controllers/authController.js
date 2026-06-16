const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc     Register a new user
// @route    POST /api/auth/register
exports.registerUser = async (req, res) => {
  try {
    const { firstName, lastName, name, email, password, phone, role, location, category, experiences } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    let fName = firstName;
    let lName = lastName;
    if (!fName && name) {
      const nameParts = name ? name.trim().split(' ') : ['User'];
      fName = nameParts[0];
      lName = nameParts.slice(1).join(' ') || ' ';
    }

    const userLocation = location || 'Not Provided';

    // Handle files if any
    let profileImagePath = '';
    let verificationImagePaths = [];
    
    if (req.files) {
      if (req.files['profileImage']) {
        profileImagePath = req.files['profileImage'][0].path.replace(/\\/g, '/');
      }
      if (req.files['verificationImages']) {
        verificationImagePaths = req.files['verificationImages'].map(file => file.path.replace(/\\/g, '/'));
      }
    }

    user = new User({
      firstName: fName || 'User',
      lastName: lName || ' ',
      email,
      password,
      phone,
      role, 
      location: userLocation,
      category: category || 'other',
      experiences: experiences || '',
      profileImage: profileImagePath,
      verificationImages: verificationImagePaths,
      isVerified: role === 'worker' ? 'pending' : 'unverified'
    });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' } 
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc     Auth user & get token (Login)
// @route    POST /api/auth/login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials (Email wrong)' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials (Password wrong)' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc     Update worker details with uploaded files
// @route    POST /api/auth/worker-update
exports.updateWorkerDetails = async (req, res) => {
  try {
    const { firstName, lastName, location, phone, email, experiences, category } = req.body;

    let user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let profileImagePath = user.profileImage || '';
    if (req.files && req.files['profileImage']) {
      profileImagePath = req.files['profileImage'][0].path.replace(/\\/g, '/');
    }

    let verificationImagePaths = user.verificationImages || [];
    if (req.files && req.files['verificationImages']) {
      verificationImagePaths = req.files['verificationImages'].map(file => file.path.replace(/\\/g, '/'));
    }

    user.firstName = firstName;
    user.lastName = lastName;
    user.location = location;
    user.phone = phone;
    user.experiences = experiences;
    user.category = category;
    user.profileImage = profileImagePath;
    user.verificationImages = verificationImagePaths;

    await user.save();

    res.status(200).json({
      message: 'Worker details updated successfully!',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        location: user.location,
        category: user.category,
        profileImage: user.profileImage,
        verificationImages: user.verificationImages
      }
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc     Get profile data by email (used by customer-profile page)
// @route    POST /api/auth/worker-profile
exports.getWorkerProfile = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email }).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc     Reset password (self-service — no email token needed for this release)
// @route    POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: 'Email and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No account found with that email address' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: 'Password reset successfully! You can now log in.' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};