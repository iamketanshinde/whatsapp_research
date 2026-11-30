const router = require('express').Router();
const { protect } = require('../../middlewares/auth.middleware');
const chatController = require('./chat.controller');

router.post('/conversation', protect, chatController.getOrCreateConversation);
router.get('/:conversationId/messages', protect, chatController.getMessages);

module.exports = router;