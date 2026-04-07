import { Server } from 'socket.io';
import { Express } from 'express';
import { createServer } from 'http';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  SocketData
} from './typs';
import { setupMessageHandlers } from './handlers/massage';
import { setupTypingHandlers } from './handlers/typing';

export function initSocket(app: Express) {
  const httpServer = createServer(app);
  
  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    {},
    SocketData
  >(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Middleware для аутентификации
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    const userId = socket.handshake.auth.userId;
    
    if (!token || !userId) {
      return next(new Error('Требуется аутентификация'));
    }
    
    // Здесь можно проверить JWT токен
    // const decoded = verifyToken(token);
    
    socket.data.userId = Number(userId);
    socket.data.username = socket.handshake.auth.username || 'Anonymous';
    
    next();
  });

  // Обработка подключений
  io.on('connection', (socket) => {
    console.log(`🔗 Подключён: ${socket.data.username} (ID: ${socket.data.userId})`);

    // Подключаем обработчики
    setupMessageHandlers(socket, io);
    setupTypingHandlers(socket, io);

    // Отключение
    socket.on('disconnect', (reason) => {
      console.log(`❌ Отключён: ${socket.data.username} (${reason})`);
    });
  });

  return { httpServer, io };
}