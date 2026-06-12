import Message from '../models/Message.js';
import Chat from '../models/Chat.js';
import User from '../models/User.js';

export const sendMessage = async (req, res) => {
  try {
    const { content, chatId } = req.body;
    if (!content && !req.file) {
      return res.status(400).json({ message: 'Message content or image required' });
    }
    if (!chatId) return res.status(400).json({ message: 'ChatId required' });

    const messageData = {
      sender: req.user._id,
      content: content || '',
      chat: chatId,
    };

    if (req.file) {
      messageData.image = req.file.path;
    }

    let message = await Message.create(messageData);

    message = await message.populate('sender', 'name avatar');
    message = await message.populate('chat');
    message = await User.populate(message, {
      path: 'chat.users',
      select: 'name avatar email',
    });

    await Chat.findByIdAndUpdate(chatId, { latestMessage: message });

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const allMessages = async (req, res) => {
  try {
    const messages = await Message.find({ chat: req.params.chatId })
      .populate('sender', 'name avatar email')
      .populate('chat');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
