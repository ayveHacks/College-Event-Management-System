const express = require('express');
const router = express.Router();
const { getAllSponsors, addSponsor, updateSponsorStatus, deleteSponsor } = require('../controllers/sponsorController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('Admin', 'Organizer'), getAllSponsors);
router.post('/', verifyToken, requireRole('Organizer'), addSponsor);
router.put('/:id/status', verifyToken, requireRole('Admin'), updateSponsorStatus);
router.delete('/:id', verifyToken, requireRole('Admin'), deleteSponsor);

module.exports = router;
