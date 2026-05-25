const express = require('express');
const router = express.Router();
const { chat } = require('../controllers/chatController');
const { verifyToken } = require('../middleware/auth');

// All roles can chat with Ayve
router.post('/', verifyToken, chat);

module.exports = router;
