const onlineUsers = new Map();

export const setupSocket = (io) => {
  io.on('connection', (socket) => {
    const userId = socket.handshake.query.userId;
    if (userId) {
      onlineUsers.set(userId, socket.id);
      io.emit('online-users', Array.from(onlineUsers.keys()));
    }

    socket.on('join-chat', (chatId) => {
      socket.join(chatId);
    });

    socket.on('typing', (chatId) => {
      socket.to(chatId).emit('typing', chatId);
    });

    socket.on('stop-typing', (chatId) => {
      socket.to(chatId).emit('stop-typing', chatId);
    });

    socket.on('new-message', (message) => {
      const chat = message.chat;
      if (!chat?.users) return;

      chat.users.forEach((user) => {
        if (user._id === message.sender._id) return;
        const userSocketId = onlineUsers.get(user._id);
        if (userSocketId) {
          io.to(userSocketId).emit('message-received', message);
        }
      });
    });

    socket.on('disconnect', () => {
      for (const [key, value] of onlineUsers.entries()) {
        if (value === socket.id) {
          onlineUsers.delete(key);
          break;
        }
      }
      io.emit('online-users', Array.from(onlineUsers.keys()));
    });
  });
};
