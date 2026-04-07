import { Socket } from 'socket.io';
import { Server } from 'socket.io';
import { ServerToClientEvents, ClientToServerEvents, SocketData } from '../typs';

type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  {},
  SocketData
>;

export function setupTypingHandlers(socket: TypedSocket, io: Server) {
  socket.on('typing', ({ chatId, userId, isTyping }) => {
    // Рассылаем всем в чате, КРОМЕ отправителя
    socket.to(`chat:${chatId}`).emit('userTyping', {
      chatId,
      userId,
      username: socket.data.username,
      isTyping
    });
  });
}