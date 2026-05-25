const express = require('express');
const router = express.Router();
const { getEventWiseReport, getRevenueReport, getParticipationReport, getStudentActivityReport } = require('../controllers/reportController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/events', verifyToken, requireRole('Admin'), getEventWiseReport);
router.get('/revenue', verifyToken, requireRole('Admin'), getRevenueReport);
router.get('/participation', verifyToken, requireRole('Admin'), getParticipationReport);
router.get('/students', verifyToken, requireRole('Admin'), getStudentActivityReport);

module.exports = router;
