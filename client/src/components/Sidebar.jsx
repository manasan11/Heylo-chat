import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useSocket } from '../context/SocketContext';
import API from '../utils/axios';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { chats, selectedChat, setSelectedChat, accessChat, fetchChats } = useChat();
  const { onlineUsers } = useSocket();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    setSearching(true);
    try {
      const { data } = await API.get(`/users?search=${search}`);
      setResults(data);
    } catch {
      setResults([]);
    }
    setSearching(false);
  };

  const selectUser = async (userId) => {
    await accessChat(userId);
    setSearch('');
    setResults([]);
  };

  const getChatName = (chat) => {
    if (chat.isGroupChat) return chat.chatName;
    const other = chat.users?.find((u) => u._id !== user._id);
    return other?.name || 'Unknown';
  };

  const getChatAvatar = (chat) => {
    if (chat.isGroupChat) return null;
    const other = chat.users?.find((u) => u._id !== user._id);
    return other?.avatar;
  };

  const isOnline = (chat) => {
    const other = chat.users?.find((u) => u._id !== user._id);
    return other ? onlineUsers.includes(other._id) : false;
  };

  return (
    <div className="w-80 bg-gray-800 flex flex-col h-full border-r border-gray-700">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img
              src={user?.avatar}
              alt=""
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <h2 className="font-semibold">{user?.name}</h2>
              <span className="text-xs text-green-400">Online</span>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-sm text-gray-400 hover:text-white transition"
          >
            Logout
          </button>
        </div>
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="w-full px-4 py-2 rounded-xl bg-gray-700 text-white text-sm border border-gray-600 focus:border-blue-500 focus:outline-none"
          />
        </form>
        {results.length > 0 && (
          <div className="mt-2 bg-gray-700 rounded-xl overflow-hidden">
            {results.map((u) => (
              <button
                key={u._id}
                onClick={() => selectUser(u._id)}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-600 transition text-left"
              >
                <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-gray-400">{u.email}</p>
                </div>
              </button>
            ))}
          </div>
        )}
        {searching && <p className="text-xs text-gray-400 mt-2">Searching...</p>}
      </div>
      <div className="flex-1 overflow-y-auto">
        {chats.map((chat) => (
          <button
            key={chat._id}
            onClick={() => setSelectedChat(chat)}
            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-700 transition text-left ${
              selectedChat?._id === chat._id ? 'bg-gray-700' : ''
            }`}
          >
            <div className="relative">
              <img
                src={getChatAvatar(chat)}
                alt=""
                className="w-10 h-10 rounded-full object-cover"
              />
              {isOnline(chat) && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-800" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{getChatName(chat)}</p>
              {chat.latestMessage && (
                <p className="text-xs text-gray-400 truncate">
                  {chat.latestMessage.content}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
