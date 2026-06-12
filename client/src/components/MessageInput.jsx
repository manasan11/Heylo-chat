import { useState, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { useSocket } from '../context/SocketContext';

const MessageInput = () => {
  const [message, setMessage] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const { selectedChat, sendMessage, setTyping } = useChat();
  const { socket } = useSocket();
  const fileRef = useRef(null);
  const typingTimeout = useRef(null);

  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (!socket || !selectedChat) return;

    if (!typingTimeout.current) {
      socket.emit('typing', selectedChat._id);
      setTyping(true);
    }

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('stop-typing', selectedChat._id);
      setTyping(false);
      typingTimeout.current = null;
    }, 1500);
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() && !image) return;
    await sendMessage(message, selectedChat._id, image);
    setMessage('');
    setImage(null);
    setPreview(null);
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
      socket?.emit('stop-typing', selectedChat._id);
      setTyping(false);
      typingTimeout.current = null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-gray-700 bg-gray-800">
      {preview && (
        <div className="mb-2 relative inline-block">
          <img src={preview} alt="" className="h-20 rounded-lg" />
          <button
            type="button"
            onClick={() => { setImage(null); setPreview(null); }}
            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center"
          >
            ×
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="text-gray-400 hover:text-white transition"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>
        <input type="file" ref={fileRef} onChange={handleImage} className="hidden" accept="image/*" />
        <input
          type="text"
          value={message}
          onChange={handleTyping}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 rounded-xl bg-gray-700 text-white text-sm border border-gray-600 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>
    </form>
  );
};

export default MessageInput;
