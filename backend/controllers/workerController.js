const User = require('../models/User');

// 1. Worker Profile save / update (JWT protected)
const updateWorkerDetails = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { firstName, lastName, location, phone, experiences, category } = req.body;
    const files = req.files;

    const currentUser = await User.findById(userId);
    if (!currentUser) return res.status(404).json({ message: 'User not found' });

    let profileImagePath = currentUser.profileImage || '';
    let verificationPaths = currentUser.verificationImages || [];

    if (files && files['profileImage']) {
      profileImagePath = files['profileImage'][0].path.replace(/\\/g, '/');
    }
    if (files && files['verificationImages']) {
      verificationPaths = files['verificationImages'].map(f => f.path.replace(/\\/g, '/'));
    }

    const updatedWorker = await User.findByIdAndUpdate(
      userId,
      {
        ...(firstName   !== undefined && { firstName }),
        ...(lastName    !== undefined && { lastName }),
        ...(location    !== undefined && { location }),
        ...(phone       !== undefined && { phone }),
        ...(experiences !== undefined && { experiences }),
        ...(category    !== undefined && { category }),
        profileImage:       profileImagePath,
        verificationImages: verificationPaths,
        isVerified: 'pending', // triggers re-review after edit
      },
      { new: true, select: '-password' }
    );

    res.status(200).json({
      message: 'Worker profile updated successfully! Re-submitted for verification.',
      user: updatedWorker,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Get own worker profile (JWT protected — any role can fetch their own profile)
const getWorkerProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ message: 'Profile not found' });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Search workers by category (public)
const getWorkersByCategory = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = { role: 'worker', ...(category && { category }) };
    const workers = await User.find(filter).select('-password');
    res.status(200).json(workers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { updateWorkerDetails, getWorkerProfile, getWorkersByCategory };