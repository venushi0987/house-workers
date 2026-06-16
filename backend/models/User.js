const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  firstName: { 
    type: String, 
    required: [true, 'First name is required'],
    trim: true 
  },
  lastName: { 
    type: String, 
    required: [true, 'Last name is required'],
    trim: true 
  },
  email: { 
    type: String, 
    required: [true, 'Email address is required'], 
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: { 
    type: String, 
    required: [true, 'Phone number is required'],
    trim: true 
  },
  password: { 
    type: String, 
    required: [true, 'Password is required'],
    minlength: 6
  },
  role: { 
    type: String, 
    enum: ['customer', 'worker', 'admin'], 
    required: [true, 'Role is required'] 
  },
  category: { 
    type: String, 
    enum: ['baby_sitter', 'domestic_helper', 'other'], 
    required: [true, 'Category is required'],
    default: 'other' 
  },
  location: { 
    type: String, 
    required: [true, 'Location is required'],
    trim: true 
  },
  experiences: { 
    type: String, 
    default: '' 
  },
  profileImage: { 
    type: String, 
    default: '' 
  },
  verificationImages: { 
    type: [String], 
    default: [] 
  },
  isVerified: { 
    type: String, 
    enum: ['unverified', 'pending', 'approved'], 
    default: 'unverified' 
  }
});

module.exports = mongoose.model('User', UserSchema);