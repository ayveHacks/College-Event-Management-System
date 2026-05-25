const db = require('../config/db');

// GET all feedback (Admin)
const getAllFeedback = async (req, res) => {
  try {
    const [feedback] = await db.query(
      `SELECT f.*, pa.participation_status, s.name as student_name, e.event_name
       FROM feedback f
       JOIN participant pa ON f.participant_id = pa.participant_id
       JOIN registration r ON pa.registration_id = r.registration_id
       JOIN student s ON r.student_id = s.student_id
       JOIN event e ON r.event_id = e.event_id
       ORDER BY f.feedback_id DESC`
    );
    return res.json({ success: true, data: feedback });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET student's own submitted feedback + eligible events
const getStudentFeedback = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Get all participated events (eligible for feedback)
    const [participated] = await db.query(
      `SELECT pa.participant_id, pa.participation_status, pa.result, pa.certificate_issued,
              e.event_name, e.event_date, e.event_type, e.event_id,
              f.feedback_id, f.rating, f.comments
       FROM registration r
       JOIN event e ON r.event_id = e.event_id
       JOIN participant pa ON pa.registration_id = r.registration_id
       LEFT JOIN feedback f ON f.participant_id = pa.participant_id
       WHERE r.student_id = ? AND pa.participation_status = 'Participated'
       ORDER BY e.event_date DESC`,
      [studentId]
    );

    return res.json({ success: true, data: participated });
  } catch (err) {
    console.error('getStudentFeedback error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET feedback for organizer's events
const getOrganizerFeedback = async (req, res) => {
  try {
    const organizerId = req.user.id;
    const [feedback] = await db.query(
      `SELECT f.*, s.name as student_name, e.event_name, e.event_date
       FROM feedback f
       JOIN participant pa ON f.participant_id = pa.participant_id
       JOIN registration r ON pa.registration_id = r.registration_id
       JOIN student s ON r.student_id = s.student_id
       JOIN event e ON r.event_id = e.event_id
       WHERE e.organizer_id = ?
       ORDER BY f.feedback_id DESC`,
      [organizerId]
    );
    return res.json({ success: true, data: feedback });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST submit feedback (Student — after participation)
const submitFeedback = async (req, res) => {
  try {
    const { participant_id, rating, comments } = req.body;
    if (rating < 1 || rating > 5) return res.status(400).json({ success: false, message: 'Rating must be 1-5.' });

    // Verify participant exists and belongs to this student
    const [rows] = await db.query(
      `SELECT pa.participant_id FROM participant pa
       JOIN registration r ON pa.registration_id = r.registration_id
       WHERE pa.participant_id = ? AND r.student_id = ?`,
      [participant_id, req.user.id]
    );
    if (rows.length === 0) return res.status(403).json({ success: false, message: 'Participant record not found.' });

    // Check duplicate feedback
    const [existing] = await db.query('SELECT feedback_id FROM feedback WHERE participant_id = ?', [participant_id]);
    if (existing.length > 0) return res.status(409).json({ success: false, message: 'Feedback already submitted.' });

    const [result] = await db.query(
      'INSERT INTO feedback (rating, comments, participant_id) VALUES (?, ?, ?)',
      [rating, comments, participant_id]
    );
    return res.status(201).json({ success: true, message: 'Feedback submitted!', feedback_id: result.insertId });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllFeedback, getStudentFeedback, getOrganizerFeedback, submitFeedback };

