const express = require('express');
const router = express.Router();
const { getAllFeedback, getStudentFeedback, getOrganizerFeedback, submitFeedback } = require('../controllers/feedbackController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('Admin'), getAllFeedback);
router.get('/mine', verifyToken, requireRole('Student'), getStudentFeedback);
router.get('/organizer', verifyToken, requireRole('Organizer'), getOrganizerFeedback);
router.post('/', verifyToken, requireRole('Student'), submitFeedback);

module.exports = router;

