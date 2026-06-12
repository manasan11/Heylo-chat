import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../utils/axios';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const { user } = useAuth();
  const { socket } = useSocket();

  const fetchChats = useCallback(async () => {
    try {
      const { data } = await API.get('/chats');
      setChats(data);
    } catch (err) {
      console.error('Failed to fetch chats', err);
    }
  }, []);

  const fetchMessages = useCallback(async (chatId) => {
    if (!chatId) return;
    try {
      const { data } = await API.get(`/messages/${chatId}`);
      setMessages(data);
    } catch (err) {
      console.error('Failed to fetch messages', err);
    }
  }, []);

  const sendMessage = useCallback(async (content, chatId, image = null) => {
    try {
      const formData = new FormData();
      formData.append('content', content);
      formData.append('chatId', chatId);
      if (image) formData.append('image', image);

      const { data } = await API.post('/messages', formData, {
        headers: image ? { 'Content-Type': 'multipart/form-data' } : {},
      });
      setMessages((prev) => [...prev, data]);
      socket?.emit('new-message', data);
      return data;
    } catch (err) {
      console.error('Failed to send message', err);
    }
  }, [socket]);

  const accessChat = async (userId) => {
    try {
      const { data } = await API.post('/chats', { userId });
      setSelectedChat(data);
      fetchChats();
      return data;
    } catch (err) {
      console.error('Failed to access chat', err);
    }
  };

  useEffect(() => {
    if (!socket) return;

    socket.on('message-received', (message) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === message._id)) return prev;
        return [...prev, message];
      });
      fetchChats();
    });

    socket.on('typing', (chatId) => {
      if (chatId === selectedChat?._id) setIsTyping(true);
    });

    socket.on('stop-typing', (chatId) => {
      if (chatId === selectedChat?._id) setIsTyping(false);
    });

    return () => {
      socket.off('message-received');
      socket.off('typing');
      socket.off('stop-typing');
    };
  }, [socket, selectedChat, fetchChats]);

  useEffect(() => {
    if (user) fetchChats();
  }, [user, fetchChats]);

  useEffect(() => {
    if (selectedChat) fetchMessages(selectedChat._id);
  }, [selectedChat, fetchMessages]);

  return (
    <ChatContext.Provider
      value={{
        chats,
        setChats,
        selectedChat,
        setSelectedChat,
        messages,
        setMessages,
        typing,
        setTyping,
        isTyping,
        fetchChats,
        fetchMessages,
        sendMessage,
        accessChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
