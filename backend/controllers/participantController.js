const db = require('../config/db');

// GET all participants (Admin/Organizer)
const getAllParticipants = async (req, res) => {
  try {
    const { event_id } = req.query;
    let conditions = [];
    let params = [];
    if (event_id) { conditions.push('r.event_id = ?'); params.push(event_id); }
    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [participants] = await db.query(
      `SELECT pa.*, r.student_id, r.event_id, r.status as reg_status,
       s.name as student_name, s.email, s.department, e.event_name
       FROM participant pa
       JOIN registration r ON pa.registration_id = r.registration_id
       JOIN student s ON r.student_id = s.student_id
       JOIN event e ON r.event_id = e.event_id
       ${where} ORDER BY s.name`,
      params
    );
    return res.json({ success: true, data: participants });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST create participant record (when registration is confirmed)
const createParticipant = async (req, res) => {
  try {
    const { registration_id } = req.body;
    const [existing] = await db.query('SELECT participant_id FROM participant WHERE registration_id = ?', [registration_id]);
    if (existing.length > 0) return res.status(409).json({ success: false, message: 'Participant record already exists.' });

    const [result] = await db.query(
      'INSERT INTO participant (registration_id) VALUES (?)', [registration_id]
    );
    return res.status(201).json({ success: true, participant_id: result.insertId });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT update participant (Organizer marks attendance, result, certificate)
const updateParticipant = async (req, res) => {
  try {
    const { participation_status, result, certificate_issued } = req.body;
    await db.query(
      'UPDATE participant SET participation_status=?, result=?, certificate_issued=? WHERE participant_id=?',
      [participation_status, result, certificate_issued ? 1 : 0, req.params.id]
    );
    return res.json({ success: true, message: 'Participant updated.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllParticipants, createParticipant, updateParticipant };
