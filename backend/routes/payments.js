const express = require('express');
const router = express.Router();
const { getAllPayments, getMyPayments, makePayment } = require('../controllers/paymentController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('Admin'), getAllPayments);
router.get('/mine', verifyToken, requireRole('Student'), getMyPayments);
router.post('/', verifyToken, requireRole('Student'), makePayment);

module.exports = router;
