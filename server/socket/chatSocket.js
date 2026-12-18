function registerChatSocket(io) {
  const onlineUsers = new Map(); // userId -> Set<socketId>

  function emitOnlineList() {
    io.emit('presence:online', Array.from(onlineUsers.keys()));
  }

  io.on('connection', (socket) => {
    socket.on('user:register', (userId) => {
      if (!userId) return;
      socket.userId = userId;
      socket.join(userId);
      if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
      }
      onlineUsers.get(userId).add(socket.id);
      emitOnlineList();
    });

    socket.on('chat:typing', ({ senderId, receiverId, isTyping }) => {
      if (receiverId) {
        io.to(receiverId).emit('chat:typing', { senderId, isTyping: Boolean(isTyping) });
      }
    });

    // Real-time audio / video call signaling
    socket.on('call:offer', ({ callerId, callerName, calleeId, callType }) => {
      if (calleeId) {
        io.to(calleeId).emit('call:incoming', {
          callerId,
          callerName,
          callType: callType || 'audio',
        });
      }
    });

    socket.on('call:answer', ({ callerId, calleeId, accepted }) => {
      if (callerId) {
        io.to(callerId).emit('call:answered', {
          calleeId,
          accepted: Boolean(accepted),
        });
      }
    });

    socket.on('call:end', ({ peerId, fromId }) => {
      if (peerId) {
        io.to(peerId).emit('call:ended', { fromId });
      }
    });

    // WebRTC SDP & ICE candidate relay for live video & audio
    socket.on('webrtc:offer', ({ peerId, fromId, sdp }) => {
      if (peerId) {
        io.to(peerId).emit('webrtc:offer', { fromId, sdp });
      }
    });

    socket.on('webrtc:answer', ({ peerId, fromId, sdp }) => {
      if (peerId) {
        io.to(peerId).emit('webrtc:answer', { fromId, sdp });
      }
    });

    socket.on('webrtc:ice-candidate', ({ peerId, fromId, candidate }) => {
      if (peerId) {
        io.to(peerId).emit('webrtc:ice-candidate', { fromId, candidate });
      }
    });

    socket.on('disconnect', () => {
      const userId = socket.userId;
      if (userId && onlineUsers.has(userId)) {
        const set = onlineUsers.get(userId);
        set.delete(socket.id);
        if (set.size === 0) {
          onlineUsers.delete(userId);
        }
        emitOnlineList();
      }
    });
  });
}

module.exports = { registerChatSocket };
