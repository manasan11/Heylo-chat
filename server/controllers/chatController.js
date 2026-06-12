import Chat from '../models/Chat.js';
import User from '../models/User.js';

export const accessChat = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'UserId param required' });

    let chat = await Chat.findOne({
      isGroupChat: false,
      users: { $all: [req.user._id, userId] },
    })
      .populate('users', '-password')
      .populate('latestMessage');

    if (chat) {
      return res.json(chat);
    }

    chat = await Chat.create({
      chatName: 'sender',
      isGroupChat: false,
      users: [req.user._id, userId],
    });

    chat = await chat.populate('users', '-password');
    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const fetchChats = async (req, res) => {
  try {
    const chats = await Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
      .populate('users', '-password')
      .populate('groupAdmin', '-password')
      .populate('latestMessage')
      .sort({ updatedAt: -1 });

    const populated = await User.populate(chats, {
      path: 'latestMessage.sender',
      select: 'name email avatar',
    });

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createGroupChat = async (req, res) => {
  try {
    const { name, users } = req.body;
    if (!name || !users) return res.status(400).json({ message: 'Name and users required' });

    const parsedUsers = JSON.parse(users);
    if (parsedUsers.length < 2) {
      return res.status(400).json({ message: 'Need at least 2 users for group' });
    }

    parsedUsers.push(req.user);

    const group = await Chat.create({
      chatName: name,
      isGroupChat: true,
      users: parsedUsers,
      groupAdmin: req.user,
    });

    const fullGroup = await Chat.findById(group._id)
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    res.status(201).json(fullGroup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addToGroup = async (req, res) => {
  try {
    const { chatId, userId } = req.body;
    const updated = await Chat.findByIdAndUpdate(
      chatId,
      { $push: { users: userId } },
      { new: true }
    )
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    if (!updated) return res.status(404).json({ message: 'Chat not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeFromGroup = async (req, res) => {
  try {
    const { chatId, userId } = req.body;
    const updated = await Chat.findByIdAndUpdate(
      chatId,
      { $pull: { users: userId } },
      { new: true }
    )
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    if (!updated) return res.status(404).json({ message: 'Chat not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
