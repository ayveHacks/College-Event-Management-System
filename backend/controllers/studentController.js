const db = require('../config/db');
const bcrypt = require('bcryptjs');


// GET all students
const getAllStudents = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const searchParam = `%${search}%`;
    const [students] = await db.query(
      `SELECT student_id, name, email, phone, department, year, college_id_number, role
       FROM student WHERE name LIKE ? OR email LIKE ? OR department LIKE ?
       LIMIT ? OFFSET ?`,
      [searchParam, searchParam, searchParam, limit, offset]
    );
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM student WHERE name LIKE ? OR email LIKE ? OR department LIKE ?`,
      [searchParam, searchParam, searchParam]
    );
    return res.json({ success: true, data: students, total, page, limit });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET single student
const getStudentById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT student_id, name, email, phone, department, year, college_id_number, role FROM student WHERE student_id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Student not found.' });
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT update student (Admin)
const updateStudent = async (req, res) => {
  try {
    const { name, email, phone, department, year, college_id_number } = req.body;
    await db.query(
      `UPDATE student SET name=?, email=?, phone=?, department=?, year=?, college_id_number=? WHERE student_id=?`,
      [name, email, phone, department, year, college_id_number, req.params.id]
    );
    return res.json({ success: true, message: 'Student updated.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE student (Admin)
const deleteStudent = async (req, res) => {
  try {
    await db.query('DELETE FROM student WHERE student_id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Student deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET student dashboard stats
const getStudentStats = async (req, res) => {
  try {
    const studentId = req.user.id;
    const [[{ totalRegistrations }]] = await db.query(
      'SELECT COUNT(*) as totalRegistrations FROM registration WHERE student_id = ?', [studentId]
    );
    const [[{ confirmedRegistrations }]] = await db.query(
      'SELECT COUNT(*) as confirmedRegistrations FROM registration WHERE student_id = ? AND status = "Confirmed"', [studentId]
    );
    const [[{ totalPayments }]] = await db.query(
      `SELECT COALESCE(SUM(p.amount), 0) as totalPayments
       FROM payment p JOIN registration r ON p.registration_id = r.registration_id
       WHERE r.student_id = ? AND p.payment_status = 'Success'`, [studentId]
    );
    const [[{ certificatesIssued }]] = await db.query(
      `SELECT COUNT(*) as certificatesIssued FROM participant pa
       JOIN registration r ON pa.registration_id = r.registration_id
       WHERE r.student_id = ? AND pa.certificate_issued = 1`, [studentId]
    );
    return res.json({ success: true, data: { totalRegistrations, confirmedRegistrations, totalPayments, certificatesIssued } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET own profile (Student)
const getMyProfile = async (req, res) => {
  try {
    const studentId = req.user.id;
    // Try to get profile with photo; column may not exist
    let profileData;
    try {
      const [rows] = await db.query(
        `SELECT student_id, name, email, phone, department, year, college_id_number, role, profile_photo
         FROM student WHERE student_id = ?`,
        [studentId]
      );
      profileData = rows[0];
    } catch (e) {
      // profile_photo column may not exist yet
      const [rows] = await db.query(
        `SELECT student_id, name, email, phone, department, year, college_id_number, role
         FROM student WHERE student_id = ?`,
        [studentId]
      );
      profileData = rows[0];
    }
    if (!profileData) return res.status(404).json({ success: false, message: 'Student not found.' });

    // Get achievements
    const [achievements] = await db.query(
      `SELECT pa.result, pa.certificate_issued, pa.participation_status,
               e.event_name, e.event_date, e.event_type
       FROM participant pa
       JOIN registration r ON pa.registration_id = r.registration_id
       JOIN event e ON r.event_id = e.event_id
       WHERE r.student_id = ? AND pa.participation_status = 'Participated'
       ORDER BY e.event_date DESC`,
      [studentId]
    );

    return res.json({ success: true, data: { ...profileData, achievements } });
  } catch (err) {
    console.error('getMyProfile error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT update own profile (Student)
const updateMyProfile = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { name, phone, department, year, profile_photo } = req.body;

    // Try to update with profile_photo
    try {
      await db.query(
        `UPDATE student SET name=?, phone=?, department=?, year=?, profile_photo=? WHERE student_id=?`,
        [name, phone, department, year, profile_photo || null, studentId]
      );
    } catch (e) {
      // profile_photo column may not exist — add it
      try {
        await db.query(`ALTER TABLE student ADD COLUMN profile_photo MEDIUMTEXT`);
        await db.query(
          `UPDATE student SET name=?, phone=?, department=?, year=?, profile_photo=? WHERE student_id=?`,
          [name, phone, department, year, profile_photo || null, studentId]
        );
      } catch (e2) {
        // Just update without photo
        await db.query(
          `UPDATE student SET name=?, phone=?, department=?, year=? WHERE student_id=?`,
          [name, phone, department, year, studentId]
        );
      }
    }

    return res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('updateMyProfile error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllStudents, getStudentById, updateStudent, deleteStudent, getStudentStats, getMyProfile, updateMyProfile };
