import jwt from 'jsonwebtoken';
import Conversation from '../models/Conversation.js';
import TravelCircle from '../models/TravelCircle.js';
import Notification from '../models/Notification.js';

const onlineUsers = new Map(); // userId -> socketId

export const initSocket = (io) => {
  // Auth middleware for Socket.IO
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} (user: ${socket.userId})`);

    // Track online status
    onlineUsers.set(socket.userId, socket.id);
    io.emit('users:online', Array.from(onlineUsers.keys()));

    // ─── JOIN ROOMS ─────────────────────────────────────────────────────────
    socket.on('join:conversation', (conversationId) => {
      socket.join(`conv:${conversationId}`);
    });

    socket.on('join:circle', (circleId) => {
      socket.join(`circle:${circleId}`);
    });

    socket.on('join:notifications', () => {
      socket.join(`notif:${socket.userId}`);
    });

    // ─── DIRECT MESSAGING ───────────────────────────────────────────────────
    socket.on('chat:send', async ({ conversationId, content, type = 'text' }) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) return;

        const isParticipant = conversation.participants.some(
          (p) => p.toString() === socket.userId
        );
        if (!isParticipant) return;

        const message = {
          sender: socket.userId,
          content,
          type,
          readBy: [socket.userId],
          createdAt: new Date(),
        };

        conversation.messages.push(message);
        conversation.lastMessage = { content, sender: socket.userId, at: new Date() };

        // Increment unread for other participants
        for (const p of conversation.participants) {
          if (p.toString() !== socket.userId) {
            const count = conversation.unreadCount.get(p.toString()) || 0;
            conversation.unreadCount.set(p.toString(), count + 1);
          }
        }

        await conversation.save();

        const newMsg = conversation.messages[conversation.messages.length - 1];
        io.to(`conv:${conversationId}`).emit('chat:message', {
          conversationId,
          message: newMsg,
        });

        // Notify offline recipients
        for (const p of conversation.participants) {
          const pid = p.toString();
          if (pid !== socket.userId && !onlineUsers.has(pid)) {
            await Notification.create({
              user: pid,
              type: 'new_message',
              title: 'New Message',
              message: content.substring(0, 80),
              metadata: { conversationId },
            });
          }
        }
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message.' });
      }
    });

    socket.on('chat:typing', ({ conversationId, isTyping }) => {
      socket.to(`conv:${conversationId}`).emit('chat:typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    socket.on('chat:read', async ({ conversationId }) => {
      const conversation = await Conversation.findById(conversationId);
      if (!conversation) return;
      conversation.unreadCount.set(socket.userId, 0);
      await conversation.save();
    });

    // ─── TRAVEL CIRCLE CHAT ──────────────────────────────────────────────────
    socket.on('circle:send', async ({ circleId, content }) => {
      try {
        const circle = await TravelCircle.findById(circleId);
        if (!circle) return;

        const isMember = circle.members.some(
          (m) => m.user.toString() === socket.userId && m.status === 'active'
        );
        if (!isMember) return;

        const message = {
          sender: socket.userId,
          content,
          type: 'text',
          timestamp: new Date(),
          readBy: [socket.userId],
        };

        circle.messages.push(message);
        await circle.save();

        const newMsg = circle.messages[circle.messages.length - 1];
        io.to(`circle:${circleId}`).emit('circle:message', {
          circleId,
          message: newMsg,
        });
      } catch (err) {
        socket.emit('error', { message: 'Failed to send circle message.' });
      }
    });

    socket.on('circle:typing', ({ circleId, isTyping }) => {
      socket.to(`circle:${circleId}`).emit('circle:typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    // ─── CIRCLE VOTING (realtime broadcast) ──────────────────────────────────
    socket.on('circle:vote-update', ({ circleId, voteData }) => {
      socket.to(`circle:${circleId}`).emit('circle:vote-updated', voteData);
    });

    // ─── NOTIFICATIONS ───────────────────────────────────────────────────────
    socket.on('notification:read', async ({ notificationId }) => {
      await Notification.findByIdAndUpdate(notificationId, { isRead: true });
    });

    // ─── BOOKING STATUS ──────────────────────────────────────────────────────
    socket.on('booking:join', (bookingId) => {
      socket.join(`booking:${bookingId}`);
    });

    // ─── DISCONNECT ──────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      onlineUsers.delete(socket.userId);
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  // Helper: Push notification to specific user's socket
  io.notifyUser = (userId, event, data) => {
    const socketId = onlineUsers.get(userId.toString());
    if (socketId) {
      io.to(`notif:${userId}`).emit(event, data);
    }
  };
};
