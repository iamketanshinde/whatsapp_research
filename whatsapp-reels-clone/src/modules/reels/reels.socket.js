module.exports = (io, socket) => {
  socket.on('reel:join', (reelId) => socket.join(`reel:${reelId}`));
};