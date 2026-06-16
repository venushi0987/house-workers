const express = require('express');
const router = express.Router();
const { updateWorkerDetails, getWorkerProfile, getWorkersByCategory } = require('../controllers/workerController');
const { workerUpload } = require('../middlewares/workerUpload');
const { protect } = require('../middlewares/authMiddleware'); // ඔයාගේ ලොගින් මිලඩ්වෙයාර් එක

router.post('/worker-update', protect, workerUpload, updateWorkerDetails);
router.get('/worker-profile', protect, getWorkerProfile);
router.get('/search-workers', getWorkersByCategory); // මේක ආරක්ෂිත කරන්නත් පුළුවන්, නැත්නම් public තියන්නත් පුළුවන්

module.exports = router;