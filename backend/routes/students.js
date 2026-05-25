const express = require('express');
const router = express.Router();
const { getAllStudents, getStudentById, updateStudent, deleteStudent, getStudentStats, getMyProfile, updateMyProfile } = require('../controllers/studentController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('Admin'), getAllStudents);
router.get('/stats', verifyToken, requireRole('Student'), getStudentStats);
router.get('/mine/profile', verifyToken, requireRole('Student'), getMyProfile);
router.put('/mine/profile', verifyToken, requireRole('Student'), updateMyProfile);
router.get('/:id', verifyToken, requireRole('Admin'), getStudentById);
router.put('/:id', verifyToken, requireRole('Admin'), updateStudent);
router.delete('/:id', verifyToken, requireRole('Admin'), deleteStudent);

module.exports = router;
