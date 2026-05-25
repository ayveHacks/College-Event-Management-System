const express = require('express');
const router = express.Router();
const { getAllEvents, getEventById, createEvent, updateEvent, deleteEvent, getAdminStats } = require('../controllers/eventController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/admin-stats', verifyToken, requireRole('Admin'), getAdminStats);
router.get('/', verifyToken, getAllEvents); // All roles can view
router.get('/:id', verifyToken, getEventById);
router.post('/', verifyToken, requireRole('Admin'), createEvent);
router.put('/:id', verifyToken, requireRole('Admin'), updateEvent);
router.delete('/:id', verifyToken, requireRole('Admin'), deleteEvent);

module.exports = router;
