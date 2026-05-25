const express = require('express');
const router = express.Router();
const { getAllParticipants, createParticipant, updateParticipant } = require('../controllers/participantController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('Admin', 'Organizer'), getAllParticipants);
router.post('/', verifyToken, requireRole('Admin', 'Organizer'), createParticipant);
router.put('/:id', verifyToken, requireRole('Admin', 'Organizer'), updateParticipant);

module.exports = router;
