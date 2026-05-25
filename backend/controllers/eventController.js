const db = require('../config/db');

// ── Auto-fix: mark past Upcoming events as Completed ─────────────────────────
const autoUpdateEventStatuses = async () => {
  try {
    const [result] = await db.query(
      `UPDATE event SET event_status = 'Completed'
       WHERE event_date < NOW() AND event_status IN ('Upcoming', 'Ongoing')`
    );
    if (result.affectedRows > 0) {
      console.log(`🔄 Auto-updated ${result.affectedRows} past event(s) → Completed`);
    }
  } catch (err) {
    console.error('autoUpdateEventStatuses error:', err.message);
  }
};

// GET all events (with venue + organizer info)
const getAllEvents = async (req, res) => {
  try {
    // Auto-fix statuses before fetching
    await autoUpdateEventStatuses();

    const { search, type, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    let conditions = [];
    let params = [];

    if (search) {
      conditions.push('(e.event_name LIKE ? OR e.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (type) { conditions.push('e.event_type = ?'); params.push(type); }
    if (status) { conditions.push('e.event_status = ?'); params.push(status); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
    const [events] = await db.query(
      `SELECT e.*, v.venue_name, v.location, o.organizer_name,
       (SELECT COUNT(*) FROM registration r WHERE r.event_id = e.event_id AND r.status != 'Cancelled') as registered_count
       FROM event e
       LEFT JOIN venue v ON e.venue_id = v.venue_id
       LEFT JOIN organizer o ON e.organizer_id = o.organizer_id
       ${where} ORDER BY e.event_date DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM event e ${where}`, params
    );
    return res.json({ success: true, data: events, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};


// GET single event
const getEventById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT e.*, v.venue_name, v.location, v.capacity as venue_capacity, v.has_projector,
       o.organizer_name, o.email as organizer_email,
       (SELECT COUNT(*) FROM registration r WHERE r.event_id = e.event_id AND r.status != 'Cancelled') as registered_count
       FROM event e
       LEFT JOIN venue v ON e.venue_id = v.venue_id
       LEFT JOIN organizer o ON e.organizer_id = o.organizer_id
       WHERE e.event_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Event not found.' });
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST create event (Admin)
const createEvent = async (req, res) => {
  try {
    const { event_name, event_date, event_type, capacity, description, registration_fee, event_status, venue_id, organizer_id } = req.body;
    const [result] = await db.query(
      `INSERT INTO event (event_name, event_date, event_type, capacity, description, registration_fee, event_status, venue_id, organizer_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [event_name, event_date, event_type, capacity, description, registration_fee, event_status || 'Upcoming', venue_id, organizer_id]
    );
    return res.status(201).json({ success: true, message: 'Event created.', event_id: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT update event (Admin)
const updateEvent = async (req, res) => {
  try {
    const { event_name, event_date, event_type, capacity, description, registration_fee, event_status, venue_id, organizer_id } = req.body;
    await db.query(
      `UPDATE event SET event_name=?, event_date=?, event_type=?, capacity=?, description=?,
       registration_fee=?, event_status=?, venue_id=?, organizer_id=? WHERE event_id=?`,
      [event_name, event_date, event_type, capacity, description, registration_fee, event_status, venue_id, organizer_id, req.params.id]
    );
    return res.json({ success: true, message: 'Event updated.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE event (Admin)
const deleteEvent = async (req, res) => {
  try {
    await db.query('DELETE FROM event WHERE event_id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Event deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET admin dashboard stats
const getAdminStats = async (req, res) => {
  try {
    const [[{ totalStudents }]] = await db.query('SELECT COUNT(*) as totalStudents FROM student');
    const [[{ totalEvents }]] = await db.query('SELECT COUNT(*) as totalEvents FROM event');
    const [[{ totalRegistrations }]] = await db.query('SELECT COUNT(*) as totalRegistrations FROM registration');
    const [[{ revenue }]] = await db.query("SELECT COALESCE(SUM(amount),0) as revenue FROM payment WHERE payment_status='Success'");
    const [[{ pendingPayments }]] = await db.query("SELECT COUNT(*) as pendingPayments FROM payment WHERE payment_status='Pending'");
    const [[{ totalSponsors }]] = await db.query('SELECT COUNT(*) as totalSponsors FROM sponsor');
    const [[{ upcomingEvents }]] = await db.query("SELECT COUNT(*) as upcomingEvents FROM event WHERE event_status='Upcoming'");
    const [[{ completedEvents }]] = await db.query("SELECT COUNT(*) as completedEvents FROM event WHERE event_status='Completed'");

    return res.json({
      success: true, data: {
        totalStudents, totalEvents, totalRegistrations,
        revenue, pendingPayments, totalSponsors, upcomingEvents, completedEvents
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllEvents, getEventById, createEvent, updateEvent, deleteEvent, getAdminStats, autoUpdateEventStatuses };

