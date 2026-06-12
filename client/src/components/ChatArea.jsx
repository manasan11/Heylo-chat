import { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import MessageInput from './MessageInput';

const ChatArea = () => {
  const { selectedChat, messages, isTyping } = useChat();
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getChatName = () => {
    if (!selectedChat) return '';
    if (selectedChat.isGroupChat) return selectedChat.chatName;
    const other = selectedChat.users?.find((u) => u._id !== user._id);
    return other?.name || 'Unknown';
  };

  const getChatAvatar = () => {
    if (!selectedChat) return '';
    if (selectedChat.isGroupChat) return '';
    const other = selectedChat.users?.find((u) => u._id !== user._id);
    return other?.avatar || '';
  };

  const isOtherOnline = () => {
    if (!selectedChat || selectedChat.isGroupChat) return false;
    const other = selectedChat.users?.find((u) => u._id !== user._id);
    return other ? onlineUsers.includes(other._id) : false;
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-500">Heylo</h2>
          <p className="text-gray-600 mt-2">Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-900">
      <div className="px-4 py-3 border-b border-gray-700 bg-gray-800 flex items-center gap-3">
        <img src={getChatAvatar()} alt="" className="w-10 h-10 rounded-full object-cover" />
        <div>
          <h3 className="font-semibold">{getChatName()}</h3>
          <span className={`text-xs ${isOtherOnline() ? 'text-green-400' : 'text-gray-500'}`}>
            {isOtherOnline() ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`flex ${msg.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                msg.sender._id === user._id
                  ? 'bg-blue-600 rounded-br-sm'
                  : 'bg-gray-700 rounded-bl-sm'
              }`}
            >
              {msg.image && (
                <img src={msg.image} alt="" className="max-w-60 rounded-lg mb-1" />
              )}
              {msg.content && <p className="text-sm">{msg.content}</p>}
              <p className="text-[10px] text-gray-300 mt-1 text-right">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-700 rounded-2xl rounded-bl-sm px-4 py-2">
              <p className="text-sm text-gray-300">typing...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput />
    </div>
  );
};

export default ChatArea;
