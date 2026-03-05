const express = require('express');
const router = express.Router();
const { createDoctorProfile, getAllDoctors } = require('../controllers/doctorController');

// This handles: POST http://localhost:5000/api/doctors/profile
router.post('/profile', createDoctorProfile);

// This handles: GET http://localhost:5000/api/doctors/all
router.get('/all', getAllDoctors);

module.exports = router;