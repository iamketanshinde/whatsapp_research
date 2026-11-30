const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    messageType: {
      type: String,
      enum: ['text', 'image', 'video', 'audio', 'reel_share'],
      default: 'text',
    },
    text: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    sharedReel: { type: mongoose.Schema.Types.ObjectId, ref: 'Reel', default: null },
    status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);