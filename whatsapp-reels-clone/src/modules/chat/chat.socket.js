const Message = require('./models/message.model');
const Conversation = require('./models/conversation.model');

module.exports = (io, socket) => {
  socket.on('chat:join', (conversationId) => {
    socket.join(conversationId);
  });

  socket.on('message:send', async (payload, callback) => {
    try {
      const { conversationId, messageType, text, mediaUrl, sharedReel } = payload;

      const msg = await Message.create({
        conversationId,
        sender: socket.user.id,
        messageType: messageType || 'text',
        text,
        mediaUrl,
        sharedReel: sharedReel || null,
      });

      await Conversation.findByIdAndUpdate(conversationId, { lastMessage: msg._id });
      const populated = await msg.populate([
        { path: 'sender', select: 'username avatar' },
        { path: 'sharedReel', select: 'videoUrl caption thumbnailUrl' },
      ]);

      io.to(conversationId).emit('message:new', populated);
      if (callback) callback({ status: 'ok', data: populated });
    } catch (err) {
      if (callback) callback({ status: 'error', message: err.message });
    }
  });

  socket.on('chat:typing', ({ conversationId, isTyping }) => {
    socket.to(conversationId).emit('chat:typing', { userId: socket.user.id, isTyping });
  });
};