import { Socket } from 'socket.io';
import { Server } from 'socket.io';
import prisma from '../../db';
import { ServerToClientEvents, ClientToServerEvents, SocketData } from '../typs';

type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  {},
  SocketData
>;

export function setupMessageHandlers(socket: TypedSocket, io: Server) {
  
  // Присоединение к комнате чата
  socket.on('joinChat', async (chatId) => {
    try {
      const { userId } = socket.data;
      
      // Проверяем, что пользователь участник чата
      const chatUser = await prisma.chatUser.findUnique({
        where: {
          chatId_userId: {
            chatId,
            userId
          }
        }
      });

      if (!chatUser) {
        socket.emit('error', 'Вы не являетесь участником этого чата');
        return;
      }

      socket.join(`chat:${chatId}`);
      console.log(`📬 ${socket.data.username} присоединился к чату ${chatId}`);
    } catch (err) {
      console.error('Ошибка при присоединении к чату:', err);
      socket.emit('error', 'Не удалось присоединиться к чату');
    }
  });

  // Отправка сообщения
  socket.on('sendMessage', async ({ chatId, content, authorId }) => {
    try {
      const { userId } = socket.data;
      
      // Защита: проверяем, что sender === авторизованный пользователь
      if (userId !== authorId) {
        socket.emit('error', 'Неавторизованная отправка');
        return;
      }

      // Проверяем участие в чате
      const chatUser = await prisma.chatUser.findUnique({
        where: {
          chatId_userId: { chatId, userId }
        }
      });

      if (!chatUser) {
        socket.emit('error', 'Вы не можете писать в этот чат');
        return;
      }

      // Создаём сообщение в БД
      const newMessage = await prisma.message.create({
        data: {
          content: content.trim(),
          authorId,
          chatId
        },
        include: {
          author: {
            select: {
              id: true,
              username: true
            }
          }
        }
      });

      // Отправляем всем в комнате чата (включая отправителя)
      io.to(`chat:${chatId}`).emit('messageReceived', {
        id: newMessage.id,
        content: newMessage.content,
        authorId: newMessage.authorId,
        author: newMessage.author,
        chatId: newMessage.chatId,
        createdAt: newMessage.createdAt
      });

    } catch (err: any) {
      console.error('Ошибка при отправке сообщения:', err);
      socket.emit('error', 'Не удалось отправить сообщение');
    }
  });
}