// Клиент → Сервер
export interface ClientToServerEvents {
  joinChat: (chatId: number) => void;
  sendMessage: (data: { chatId: number; content: string; authorId: number }) => void;
  typing: (data: { chatId: number; userId: number; isTyping: boolean }) => void;
}

// Сервер → Клиент
export interface ServerToClientEvents {
  messageReceived: (message: {
    id: number;
    content: string;
    authorId: number;
    author: { id: number; username: string };
    chatId: number;
    createdAt: Date;
  }) => void;
  userTyping: (data: { chatId: number; userId: number; username: string; isTyping: boolean }) => void;
  error: (message: string) => void;
}

// Интерфейс для данных пользователя в сокете
export interface SocketData {
  userId: number;
  username: string;
}