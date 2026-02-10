const express = require('express');
const { getConversation } = require('../controllers/messageController');
const router = express.Router();

router.get('/:userId', getConversation);

module.exports = router;
