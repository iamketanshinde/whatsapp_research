const Conversation = require('./models/conversation.model');
const Message = require('./models/message.model');

exports.getOrCreateConversation = async (req, res, next) => {
  try {
    const { recipientId } = req.body;
    let convo = await Conversation.findOne({
      isGroup: false,
      participants: { $all: [req.user.id, recipientId] },
    }).populate('participants', 'username phone avatar isOnline lastSeen');

    if (!convo) {
      convo = await Conversation.create({ participants: [req.user.id, recipientId] });
    }
    res.json(convo);
  } catch (err) {
    next(err);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const messages = await Message.find({ conversationId })
      .populate('sender', 'username avatar')
      .populate('sharedReel', 'videoUrl caption thumbnailUrl likesCount')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(messages.reverse());
  } catch (err) {
    next(err);
  }
};