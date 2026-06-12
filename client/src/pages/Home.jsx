import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import { ChatProvider } from '../context/ChatContext';

const Home = () => {
  return (
    <ChatProvider>
      <div className="h-screen flex bg-gray-900">
        <Sidebar />
        <ChatArea />
      </div>
    </ChatProvider>
  );
};

export default Home;
