const db = require('../config/db');

const getAllVenues = async (req, res) => {
  try {
    const [venues] = await db.query('SELECT * FROM venue ORDER BY venue_name');
    return res.json({ success: true, data: venues });
  } catch (err) {
    console.error('getAllVenues error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const getVenueById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM venue WHERE venue_id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Venue not found.' });
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('getVenueById error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const createVenue = async (req, res) => {
  try {
    const { venue_name, location, capacity, has_projector } = req.body;
    if (!venue_name) return res.status(400).json({ success: false, message: 'Venue name is required.' });
    const [result] = await db.query(
      'INSERT INTO venue (venue_name, location, capacity, has_projector) VALUES (?, ?, ?, ?)',
      [venue_name, location || '', capacity || 100, has_projector ? 1 : 0]
    );
    return res.status(201).json({ success: true, message: 'Venue created.', venue_id: result.insertId });
  } catch (err) {
    console.error('createVenue error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const updateVenue = async (req, res) => {
  try {
    const { venue_name, location, capacity, has_projector } = req.body;
    await db.query(
      'UPDATE venue SET venue_name=?, location=?, capacity=?, has_projector=? WHERE venue_id=?',
      [venue_name, location, capacity, has_projector ? 1 : 0, req.params.id]
    );
    return res.json({ success: true, message: 'Venue updated.' });
  } catch (err) {
    console.error('updateVenue error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const deleteVenue = async (req, res) => {
  try {
    await db.query('DELETE FROM venue WHERE venue_id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Venue deleted.' });
  } catch (err) {
    console.error('deleteVenue error:', err);
    return res.status(500).json({ success: false, message: 'Cannot delete venue — it may be in use by an event.' });
  }
};

module.exports = { getAllVenues, getVenueById, createVenue, updateVenue, deleteVenue };

