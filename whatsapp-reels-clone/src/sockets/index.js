const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, CLIENT_URL } = require('../config/env.config');
const presenceHandler = require('./presence.socket');
const chatHandler = require('../modules/chat/chat.socket');
const callHandler = require('../modules/calls/call.socket');
const reelsHandler = require('../modules/reels/reels.socket');

const initSockets = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: CLIENT_URL, methods: ['GET', 'POST'] },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) return next(new Error('Authentication error'));
    try {
      socket.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    presenceHandler(io, socket);
    chatHandler(io, socket);
    callHandler(io, socket);
    reelsHandler(io, socket);
  });

  return io;
};

module.exports = initSockets;