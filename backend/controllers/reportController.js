const db = require('../config/db');

// GET event-wise report
const getEventWiseReport = async (req, res) => {
  try {
    const [data] = await db.query(
      `SELECT e.event_id, e.event_name, e.event_type, e.event_status, e.event_date,
       v.venue_name, o.organizer_name,
       COUNT(DISTINCT r.registration_id) as total_registrations,
       COUNT(DISTINCT CASE WHEN r.status = 'Confirmed' THEN r.registration_id END) as confirmed,
       COUNT(DISTINCT CASE WHEN pa.participation_status = 'Participated' THEN pa.participant_id END) as participated,
       COALESCE(SUM(p.amount), 0) as total_revenue,
       COALESCE(SUM(s.sponsorship_amount), 0) as total_sponsorship
       FROM event e
       LEFT JOIN venue v ON e.venue_id = v.venue_id
       LEFT JOIN organizer o ON e.organizer_id = o.organizer_id
       LEFT JOIN registration r ON e.event_id = r.event_id
       LEFT JOIN participant pa ON pa.registration_id = r.registration_id
       LEFT JOIN payment p ON p.registration_id = r.registration_id AND p.payment_status = 'Success'
       LEFT JOIN sponsor s ON s.event_id = e.event_id AND s.sponsorship_status = 'Confirmed'
       GROUP BY e.event_id ORDER BY e.event_date DESC`
    );
    return res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET revenue report
const getRevenueReport = async (req, res) => {
  try {
    const [data] = await db.query(
      `SELECT e.event_name, e.event_type,
       COUNT(p.payment_id) as total_payments,
       COALESCE(SUM(p.amount), 0) as registration_revenue,
       COALESCE(SUM(s.sponsorship_amount), 0) as sponsor_revenue,
       COALESCE(SUM(p.amount), 0) + COALESCE(SUM(s.sponsorship_amount), 0) as total_revenue
       FROM event e
       LEFT JOIN registration r ON e.event_id = r.event_id
       LEFT JOIN payment p ON p.registration_id = r.registration_id AND p.payment_status = 'Success'
       LEFT JOIN sponsor s ON s.event_id = e.event_id AND s.sponsorship_status = 'Confirmed'
       GROUP BY e.event_id ORDER BY total_revenue DESC`
    );
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET participation report
const getParticipationReport = async (req, res) => {
  try {
    const [data] = await db.query(
      `SELECT e.event_name, e.event_type, e.event_date, e.capacity,
       COUNT(DISTINCT r.student_id) as total_registered,
       COUNT(DISTINCT CASE WHEN pa.participation_status = 'Participated' THEN pa.participant_id END) as participated,
       COUNT(DISTINCT CASE WHEN pa.participation_status = 'Absent' THEN pa.participant_id END) as absent,
       COUNT(DISTINCT CASE WHEN pa.certificate_issued = 1 THEN pa.participant_id END) as certificates_issued,
       ROUND(COUNT(DISTINCT CASE WHEN pa.participation_status = 'Participated' THEN pa.participant_id END) * 100.0 / NULLIF(COUNT(DISTINCT r.student_id), 0), 2) as participation_rate
       FROM event e
       LEFT JOIN registration r ON e.event_id = r.event_id AND r.status = 'Confirmed'
       LEFT JOIN participant pa ON pa.registration_id = r.registration_id
       GROUP BY e.event_id ORDER BY e.event_date DESC`
    );
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET student activity report
const getStudentActivityReport = async (req, res) => {
  try {
    const [data] = await db.query(
      `SELECT s.student_id, s.name, s.email, s.department, s.year,
       COUNT(DISTINCT r.registration_id) as total_registrations,
       COUNT(DISTINCT CASE WHEN r.status = 'Confirmed' THEN r.registration_id END) as confirmed,
       COUNT(DISTINCT CASE WHEN pa.participation_status = 'Participated' THEN pa.participant_id END) as events_attended,
       COUNT(DISTINCT CASE WHEN pa.certificate_issued = 1 THEN pa.participant_id END) as certificates,
       COALESCE(SUM(p.amount), 0) as total_paid
       FROM student s
       LEFT JOIN registration r ON s.student_id = r.student_id
       LEFT JOIN participant pa ON pa.registration_id = r.registration_id
       LEFT JOIN payment p ON p.registration_id = r.registration_id AND p.payment_status = 'Success'
       GROUP BY s.student_id ORDER BY events_attended DESC`
    );
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getEventWiseReport, getRevenueReport, getParticipationReport, getStudentActivityReport };
