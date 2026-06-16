const JobPost = require('../models/JobPost');
const User = require('../models/User');

// Create a new Job Post
exports.createJobPost = async (req, res) => {
  try {
    const { title, description, category, location, phone, salary } = req.body;
    const customerId = req.user.id;

    if (!title || !description || !category || !location || !phone) {
      return res.status(400).json({ message: 'All fields except salary are required.' });
    }

    const jobPost = new JobPost({
      customer: customerId,
      title,
      description,
      category,
      location,
      phone,
      salary
    });

    await jobPost.save();

    res.status(201).json({
      message: 'Job post created successfully!',
      jobPost
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all open Job Posts (with customer details populated)
exports.getJobPosts = async (req, res) => {
  try {
    const { category, location } = req.query;
    let filter = { status: 'open' };

    if (category) {
      filter.category = category;
    }
    if (location) {
      filter.location = new RegExp(location, 'i');
    }

    const posts = await JobPost.find(filter)
      .populate('customer', 'firstName lastName email profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get job posts created by the logged-in customer
exports.getMyJobPosts = async (req, res) => {
  try {
    const customerId = req.user.id;
    const posts = await JobPost.find({ customer: customerId }).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Job Post Status (open / closed)
exports.updateJobPostStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const post = await JobPost.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Job post not found.' });
    }

    // Check if the requester is the owner of the post or an admin
    if (post.customer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to modify this post.' });
    }

    post.status = status;
    await post.save();

    res.status(200).json({ message: 'Job post status updated!', post });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a Job Post
exports.deleteJobPost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await JobPost.findById(id);

    if (!post) {
      return res.status(404).json({ message: 'Job post not found.' });
    }

    if (post.customer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this post.' });
    }

    await JobPost.findByIdAndDelete(id);

    res.status(200).json({ message: 'Job post deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
