const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { 
  createJobPost, 
  getJobPosts, 
  getMyJobPosts, 
  updateJobPostStatus, 
  deleteJobPost 
} = require('../controllers/jobPostController');

// All job posts related routes
router.post('/', protect, createJobPost);
router.get('/', getJobPosts);
router.get('/my-posts', protect, getMyJobPosts);
router.put('/status/:id', protect, updateJobPostStatus);
router.delete('/:id', protect, deleteJobPost);

module.exports = router;
