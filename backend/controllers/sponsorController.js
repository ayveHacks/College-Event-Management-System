const db = require('../config/db');

// GET all sponsors
const getAllSponsors = async (req, res) => {
  try {
    const { event_id, status } = req.query;
    let conditions = [];
    let params = [];
    if (event_id) { conditions.push('s.event_id = ?'); params.push(event_id); }
    if (status) { conditions.push('s.sponsorship_status = ?'); params.push(status); }
    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [sponsors] = await db.query(
      `SELECT s.*, e.event_name FROM sponsor s
       LEFT JOIN event e ON s.event_id = e.event_id
       ${where} ORDER BY s.sponsor_id DESC`,
      params
    );
    return res.json({ success: true, data: sponsors });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST add sponsor (Organizer)
const addSponsor = async (req, res) => {
  try {
    const { company_name, sponsorship_type, sponsorship_amount, event_id } = req.body;
    const [result] = await db.query(
      'INSERT INTO sponsor (company_name, sponsorship_type, sponsorship_amount, sponsorship_status, event_id) VALUES (?, ?, ?, ?, ?)',
      [company_name, sponsorship_type, sponsorship_amount, 'Requested', event_id]
    );
    return res.status(201).json({ success: true, message: 'Sponsor request submitted.', sponsor_id: result.insertId });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT update sponsor status (Admin)
const updateSponsorStatus = async (req, res) => {
  try {
    const { sponsorship_status } = req.body;
    await db.query('UPDATE sponsor SET sponsorship_status = ? WHERE sponsor_id = ?', [sponsorship_status, req.params.id]);
    return res.json({ success: true, message: 'Sponsor status updated.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE sponsor (Admin)
const deleteSponsor = async (req, res) => {
  try {
    await db.query('DELETE FROM sponsor WHERE sponsor_id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Sponsor deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllSponsors, addSponsor, updateSponsorStatus, deleteSponsor };
