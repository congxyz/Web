const express = require('express');
const aiController = require('../controllers/ai.controller');
const { optionalAuthenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

// POST /api/ai/chat - Send customer question to backend Gemini AI and get reply + product articles
router.post('/chat', optionalAuthenticate, aiController.chatWithAI);

module.exports = router;
