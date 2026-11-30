const User = require('../modules/users/user.model');

module.exports = async (io, socket) => {
  const userId = socket.user.id;
  socket.join(`user:${userId}`);

  await User.findByIdAndUpdate(userId, { isOnline: true });
  socket.broadcast.emit('user:presence', { userId, isOnline: true });

  socket.on('disconnect', async () => {
    const lastSeen = new Date();
    await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen });
    socket.broadcast.emit('user:presence', { userId, isOnline: false, lastSeen });
  });
};