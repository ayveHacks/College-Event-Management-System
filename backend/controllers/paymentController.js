const db = require('../config/db');

// GET all payments (Admin)
const getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;
    let conditions = [];
    let params = [];
    if (status) { conditions.push('p.payment_status = ?'); params.push(status); }
    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [payments] = await db.query(
      `SELECT p.*, r.student_id, r.event_id, s.name as student_name, e.event_name
       FROM payment p
       JOIN registration r ON p.registration_id = r.registration_id
       JOIN student s ON r.student_id = s.student_id
       JOIN event e ON r.event_id = e.event_id
       ${where} ORDER BY p.payment_date DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM payment p ${where}`, params);
    return res.json({ success: true, data: payments, total });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET my payments (Student)
const getMyPayments = async (req, res) => {
  try {
    const studentId = req.user.id;
    const [payments] = await db.query(
      `SELECT p.*, e.event_name, e.event_date
       FROM payment p
       JOIN registration r ON p.registration_id = r.registration_id
       JOIN event e ON r.event_id = e.event_id
       WHERE r.student_id = ? ORDER BY p.payment_date DESC`,
      [studentId]
    );
    return res.json({ success: true, data: payments });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST make payment (Student) — trigger auto-sets status to Success
const makePayment = async (req, res) => {
  try {
    const { registration_id, amount, payment_mode, transaction_reference } = req.body;
    // Verify registration belongs to student
    const [regRows] = await db.query(
      'SELECT * FROM registration WHERE registration_id = ? AND student_id = ?',
      [registration_id, req.user.id]
    );
    if (regRows.length === 0) return res.status(403).json({ success: false, message: 'Registration not found.' });

    const [result] = await db.query(
      'INSERT INTO payment (amount, payment_mode, transaction_reference, registration_id) VALUES (?, ?, ?, ?)',
      [amount, payment_mode, transaction_reference || `TXN${Date.now()}`, registration_id]
    );
    // Auto confirm registration
    await db.query('UPDATE registration SET status = "Confirmed" WHERE registration_id = ?', [registration_id]);

    return res.status(201).json({ success: true, message: 'Payment successful!', payment_id: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllPayments, getMyPayments, makePayment };
