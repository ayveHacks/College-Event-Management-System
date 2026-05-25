const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

/**
 * Generate JWT token for a user
 */
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * POST /api/auth/login
 * Body: { email, password, role }
 * Role: 'Admin' | 'Student' | 'Organizer'
 */
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Email, password and role are required.' });
    }

    let user = null;
    let tokenPayload = null;

    if (role === 'Admin') {
      const [rows] = await db.query('SELECT * FROM admin WHERE email = ?', [email]);
      if (rows.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      const admin = rows[0];
      const valid = await bcrypt.compare(password, admin.password);
      if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      tokenPayload = { id: admin.admin_id, email: admin.email, role: 'Admin', name: admin.name };
      user = { id: admin.admin_id, name: admin.name, email: admin.email, role: 'Admin' };

    } else if (role === 'Student') {
      const [rows] = await db.query('SELECT * FROM student WHERE email = ?', [email]);
      if (rows.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      const student = rows[0];
      const valid = await bcrypt.compare(password, student.password);
      if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      tokenPayload = { id: student.student_id, email: student.email, role: 'Student', name: student.name };
      user = { id: student.student_id, name: student.name, email: student.email, role: 'Student', department: student.department };

    } else if (role === 'Organizer') {
      const [rows] = await db.query('SELECT * FROM organizer WHERE email = ?', [email]);
      if (rows.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      const organizer = rows[0];
      const valid = await bcrypt.compare(password, organizer.password);
      if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      tokenPayload = { id: organizer.organizer_id, email: organizer.email, role: 'Organizer', name: organizer.organizer_name };
      user = { id: organizer.organizer_id, name: organizer.organizer_name, email: organizer.email, role: 'Organizer' };

    } else {
      return res.status(400).json({ success: false, message: 'Invalid role specified.' });
    }

    const token = generateToken(tokenPayload);
    return res.status(200).json({ success: true, message: 'Login successful.', token, user });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * POST /api/auth/register
 * Student self-registration only
 */
const register = async (req, res) => {
  try {
    const { name, email, phone, department, year, college_id_number, password } = req.body;

    if (!name || !email || !password || !college_id_number) {
      return res.status(400).json({ success: false, message: 'Name, email, password and college ID are required.' });
    }

    // Check if email already exists
    const [existing] = await db.query('SELECT student_id FROM student WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO student (name, email, phone, department, year, college_id_number, password, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, email, phone, department, year, college_id_number, hashedPassword, 'Student']
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please login.',
      student_id: result.insertId
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /api/auth/me
 * Returns current user info from token
 */
const getMe = async (req, res) => {
  return res.status(200).json({ success: true, user: req.user });
};

module.exports = { login, register, getMe };
