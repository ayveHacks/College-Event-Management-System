const express = require('express');
const router = express.Router();
const { getAllOrganizers, getOrganizerById, createOrganizer, updateOrganizer, deleteOrganizer, getOrganizerStats, getMyOrganizerProfile, updateMyOrganizerProfile } = require('../controllers/organizerController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/stats', verifyToken, requireRole('Organizer'), getOrganizerStats);
router.get('/mine/profile', verifyToken, requireRole('Organizer'), getMyOrganizerProfile);
router.put('/mine/profile', verifyToken, requireRole('Organizer'), updateMyOrganizerProfile);
router.get('/', verifyToken, requireRole('Admin'), getAllOrganizers);
router.get('/:id', verifyToken, requireRole('Admin', 'Organizer'), getOrganizerById);
router.post('/', verifyToken, requireRole('Admin'), createOrganizer);
router.put('/:id', verifyToken, requireRole('Admin'), updateOrganizer);
router.delete('/:id', verifyToken, requireRole('Admin'), deleteOrganizer);

module.exports = router;
