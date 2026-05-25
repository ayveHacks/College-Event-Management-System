const express = require('express');
const router = express.Router();
const { getAllRegistrations, getMyRegistrations, getOrganizerRegistrations, registerForEvent, updateRegistrationStatus, cancelRegistration } = require('../controllers/registrationController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('Admin'), getAllRegistrations);
router.get('/mine', verifyToken, requireRole('Student'), getMyRegistrations);
router.get('/organizer', verifyToken, requireRole('Organizer'), getOrganizerRegistrations);
router.post('/', verifyToken, requireRole('Student'), registerForEvent);
router.put('/:id/status', verifyToken, requireRole('Admin'), updateRegistrationStatus);
router.put('/:id/cancel', verifyToken, cancelRegistration);

module.exports = router;
