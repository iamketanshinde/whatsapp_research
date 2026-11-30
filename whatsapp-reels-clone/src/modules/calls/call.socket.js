module.exports = (io, socket) => {
  socket.on('call:offer', ({ toUserId, offer, callType }) => {
    io.to(`user:${toUserId}`).emit('call:incoming', { fromUser: socket.user, offer, callType });
  });
};