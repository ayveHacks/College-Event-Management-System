const db = require('../config/db');
const bcrypt = require('bcryptjs');

const getAllOrganizers = async (req, res) => {
  try {
    const [organizers] = await db.query(
      'SELECT organizer_id, organizer_name, email, role, contact, department_association FROM organizer ORDER BY organizer_name'
    );
    return res.json({ success: true, data: organizers });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const getOrganizerById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT organizer_id, organizer_name, email, role, contact, department_association FROM organizer WHERE organizer_id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Organizer not found.' });
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const createOrganizer = async (req, res) => {
  try {
    const { organizer_name, email, password, role, contact, department_association } = req.body;
    const [existing] = await db.query('SELECT organizer_id FROM organizer WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ success: false, message: 'Email already exists.' });
    const hashed = await bcrypt.hash(password || 'Organizer@1', 10);
    const [result] = await db.query(
      'INSERT INTO organizer (organizer_name, email, password, role, contact, department_association) VALUES (?, ?, ?, ?, ?, ?)',
      [organizer_name, email, hashed, role, contact, department_association]
    );
    return res.status(201).json({ success: true, message: 'Organizer created.', organizer_id: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const updateOrganizer = async (req, res) => {
  try {
    const { organizer_name, email, role, contact, department_association } = req.body;
    await db.query(
      'UPDATE organizer SET organizer_name=?, email=?, role=?, contact=?, department_association=? WHERE organizer_id=?',
      [organizer_name, email, role, contact, department_association, req.params.id]
    );
    return res.json({ success: true, message: 'Organizer updated.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const deleteOrganizer = async (req, res) => {
  try {
    await db.query('DELETE FROM organizer WHERE organizer_id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Organizer deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET organizer dashboard stats
const getOrganizerStats = async (req, res) => {
  try {
    const organizerId = req.user.id;
    const [[{ myEvents }]] = await db.query(
      'SELECT COUNT(*) as myEvents FROM event WHERE organizer_id = ?', [organizerId]
    );
    const [[{ totalRegistrations }]] = await db.query(
      'SELECT COUNT(*) as totalRegistrations FROM registration r JOIN event e ON r.event_id = e.event_id WHERE e.organizer_id = ?', [organizerId]
    );
    const [[{ pendingSponsors }]] = await db.query(
      "SELECT COUNT(*) as pendingSponsors FROM sponsor s JOIN event e ON s.event_id = e.event_id WHERE e.organizer_id = ? AND s.sponsorship_status IN ('Requested','Pending')", [organizerId]
    );
    const [[{ totalParticipants }]] = await db.query(
      `SELECT COUNT(*) as totalParticipants FROM participant pa
       JOIN registration r ON pa.registration_id = r.registration_id
       JOIN event e ON r.event_id = e.event_id
       WHERE e.organizer_id = ? AND pa.participation_status = 'Participated'`, [organizerId]
    );
    return res.json({ success: true, data: { myEvents, totalRegistrations, pendingSponsors, totalParticipants } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET own profile (Organizer)
const getMyOrganizerProfile = async (req, res) => {
  try {
    const organizerId = req.user.id;
    let profileData;
    try {
      const [rows] = await db.query(
        `SELECT organizer_id, organizer_name, email, role, contact, department_association, profile_photo
         FROM organizer WHERE organizer_id = ?`,
        [organizerId]
      );
      profileData = rows[0];
    } catch (e) {
      const [rows] = await db.query(
        `SELECT organizer_id, organizer_name, email, role, contact, department_association
         FROM organizer WHERE organizer_id = ?`,
        [organizerId]
      );
      profileData = rows[0];
    }
    if (!profileData) return res.status(404).json({ success: false, message: 'Organizer not found.' });

    // Get event summary
    const [events] = await db.query(
      `SELECT event_id, event_name, event_date, event_type, event_status, capacity
       FROM event WHERE organizer_id = ? ORDER BY event_date DESC`,
      [organizerId]
    );

    return res.json({ success: true, data: { ...profileData, events } });
  } catch (err) {
    console.error('getMyOrganizerProfile error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT update own profile (Organizer)
const updateMyOrganizerProfile = async (req, res) => {
  try {
    const organizerId = req.user.id;
    const { organizer_name, contact, department_association, profile_photo } = req.body;

    try {
      await db.query(
        `UPDATE organizer SET organizer_name=?, contact=?, department_association=?, profile_photo=? WHERE organizer_id=?`,
        [organizer_name, contact, department_association, profile_photo || null, organizerId]
      );
    } catch (e) {
      try {
        await db.query(`ALTER TABLE organizer ADD COLUMN profile_photo MEDIUMTEXT`);
        await db.query(
          `UPDATE organizer SET organizer_name=?, contact=?, department_association=?, profile_photo=? WHERE organizer_id=?`,
          [organizer_name, contact, department_association, profile_photo || null, organizerId]
        );
      } catch (e2) {
        await db.query(
          `UPDATE organizer SET organizer_name=?, contact=?, department_association=? WHERE organizer_id=?`,
          [organizer_name, contact, department_association, organizerId]
        );
      }
    }

    return res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('updateMyOrganizerProfile error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllOrganizers, getOrganizerById, createOrganizer, updateOrganizer, deleteOrganizer, getOrganizerStats, getMyOrganizerProfile, updateMyOrganizerProfile };
