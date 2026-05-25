const express = require('express');
const router = express.Router();
const { getAllVenues, getVenueById, createVenue, updateVenue, deleteVenue } = require('../controllers/venueController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, getAllVenues); // All roles can see venues
router.get('/:id', verifyToken, getVenueById);
router.post('/', verifyToken, requireRole('Admin'), createVenue);
router.put('/:id', verifyToken, requireRole('Admin'), updateVenue);
router.delete('/:id', verifyToken, requireRole('Admin'), deleteVenue);

module.exports = router;
