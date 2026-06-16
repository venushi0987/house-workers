const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/adminController');

// All endpoints protected and restricted to admin inside controllers
router.get('/users', protect, getAllUsers);
router.post('/users', protect, createUser);
router.put('/users/:id', protect, updateUser);
router.delete('/users/:id', protect, deleteUser);

module.exports = router;
