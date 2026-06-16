const express = require('express');
const router = express.Router();
const { registerUser, loginUser, updateWorkerDetails, getWorkerProfile, resetPassword } = require('../controllers/authController');
const { workerUpload } = require('../middlewares/workerUpload');

// Auth routes
router.post('/register',       workerUpload, registerUser);
router.post('/login',          loginUser);
router.post('/worker-profile', getWorkerProfile);
router.post('/worker-update',  workerUpload, updateWorkerDetails);
router.post('/reset-password', resetPassword);

module.exports = router;