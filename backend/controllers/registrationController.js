const db = require('../config/db');

// GET all registrations (Admin)
const getAllRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, event_id } = req.query;
    const offset = (page - 1) * limit;
    let conditions = [];
    let params = [];
    if (status) { conditions.push('r.status = ?'); params.push(status); }
    if (event_id) { conditions.push('r.event_id = ?'); params.push(event_id); }
    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [registrations] = await db.query(
      `SELECT r.*, s.name as student_name, s.email as student_email, s.department,
       e.event_name, e.event_date, e.event_type,
       p.payment_status, p.amount as paid_amount
       FROM registration r
       JOIN student s ON r.student_id = s.student_id
       JOIN event e ON r.event_id = e.event_id
       LEFT JOIN payment p ON p.registration_id = r.registration_id
       ${where} ORDER BY r.registration_date DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM registration r ${where}`, params
    );
    return res.json({ success: true, data: registrations, total });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET my registrations (Student)
const getMyRegistrations = async (req, res) => {
  try {
    const studentId = req.user.id;
    const [registrations] = await db.query(
      `SELECT r.*, e.event_name, e.event_date, e.event_type, e.event_status,
       v.venue_name, p.payment_status, p.amount as paid_amount, p.payment_mode,
       pa.participation_status, pa.result, pa.certificate_issued
       FROM registration r
       JOIN event e ON r.event_id = e.event_id
       LEFT JOIN venue v ON e.venue_id = v.venue_id
       LEFT JOIN payment p ON p.registration_id = r.registration_id
       LEFT JOIN participant pa ON pa.registration_id = r.registration_id
       WHERE r.student_id = ? ORDER BY r.registration_date DESC`,
      [studentId]
    );
    return res.json({ success: true, data: registrations });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET registrations for organizer's events
const getOrganizerRegistrations = async (req, res) => {
  try {
    const organizerId = req.user.id;
    const { event_id } = req.query;
    let conditions = ['e.organizer_id = ?'];
    let params = [organizerId];
    if (event_id) { conditions.push('r.event_id = ?'); params.push(event_id); }

    const [registrations] = await db.query(
      `SELECT r.*, s.name as student_name, s.email as student_email, s.phone, s.department,
       e.event_name, e.event_date, pa.participation_status, pa.result, pa.certificate_issued, pa.participant_id
       FROM registration r
       JOIN student s ON r.student_id = s.student_id
       JOIN event e ON r.event_id = e.event_id
       LEFT JOIN participant pa ON pa.registration_id = r.registration_id
       WHERE ${conditions.join(' AND ')} ORDER BY r.registration_date DESC`,
      params
    );
    return res.json({ success: true, data: registrations });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST register for event (Student)
const registerForEvent = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { event_id } = req.body;

    // Check duplicate
    const [existing] = await db.query(
      'SELECT registration_id FROM registration WHERE student_id = ? AND event_id = ?',
      [studentId, event_id]
    );
    if (existing.length > 0) return res.status(409).json({ success: false, message: 'Already registered for this event.' });

    // Check capacity
    const [eventRows] = await db.query('SELECT capacity FROM event WHERE event_id = ?', [event_id]);
    if (eventRows.length === 0) return res.status(404).json({ success: false, message: 'Event not found.' });

    const [[{ registered_count }]] = await db.query(
      "SELECT COUNT(*) as registered_count FROM registration WHERE event_id = ? AND status != 'Cancelled'", [event_id]
    );
    if (registered_count >= eventRows[0].capacity) {
      return res.status(400).json({ success: false, message: 'Event is fully booked.' });
    }

    const [result] = await db.query(
      'INSERT INTO registration (student_id, event_id, status) VALUES (?, ?, ?)',
      [studentId, event_id, 'Pending']
    );
    return res.status(201).json({ success: true, message: 'Registered successfully. Awaiting confirmation.', registration_id: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT update registration status (Admin)
const updateRegistrationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const VALID_STATUSES = ['Pending', 'Confirmed', 'Cancelled'];
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}.` });
    }
    await db.query('UPDATE registration SET status = ? WHERE registration_id = ?', [status, req.params.id]);
    return res.json({ success: true, message: `Registration ${status}.` });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE cancel registration (Student own or Admin)
const cancelRegistration = async (req, res) => {
  try {
    // Verify the registration exists
    const [regRows] = await db.query(
      'SELECT student_id FROM registration WHERE registration_id = ?', [req.params.id]
    );
    if (regRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }
    // Only allow if Admin or the registration belongs to the current student
    if (req.user.role !== 'Admin' && regRows[0].student_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden. You can only cancel your own registrations.' });
    }
    await db.query('UPDATE registration SET status = "Cancelled" WHERE registration_id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Registration cancelled.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllRegistrations, getMyRegistrations, getOrganizerRegistrations, registerForEvent, updateRegistrationStatus, cancelRegistration };
