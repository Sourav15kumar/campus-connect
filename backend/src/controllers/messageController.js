const Message = require("../models/Message");
const Connection = require("../models/Connection");
const User = require("../models/User");

// @route   GET /api/messages/thread/:otherUserId
// @desc    Get chat thread with another member & check messaging quota
// @access  Protected
exports.getThread = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const otherUserId = req.params.otherUserId;

    const [messages, connection, otherUser] = await Promise.all([
      Message.find({
        $or: [
          { senderId: currentUserId, recipientId: otherUserId },
          { senderId: otherUserId, recipientId: currentUserId },
        ],
      }).sort({ createdAt: 1 }),

      Connection.findOne({
        $or: [
          { requesterId: currentUserId, recipientId: otherUserId },
          { requesterId: otherUserId, recipientId: currentUserId },
        ],
      }),

      User.findById(otherUserId).select("name role currentCompany designation department profileImage coverImage bio skills"),
    ]);

    if (!otherUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isConnected = connection && connection.status === "accepted";
    const sentByMe = messages.filter((m) => m.senderId.toString() === currentUserId.toString()).length;
    const receivedFromOther = messages.filter((m) => m.senderId.toString() === otherUserId.toString()).length;
    
    // 4 messages limit: unlocked if connected OR if the other user has replied at least once
    const maxIntroMessages = 4;
    const isUnlocked = isConnected || receivedFromOther > 0;
    const introMessagesRemaining = isUnlocked ? null : Math.max(0, maxIntroMessages - sentByMe);
    const canSendMessage = isUnlocked || introMessagesRemaining > 0;

    // Mark messages as read
    await Message.updateMany(
      { senderId: otherUserId, recipientId: currentUserId, read: false },
      { read: true }
    );

    res.json({
      otherUser,
      connectionStatus: connection ? connection.status : "none",
      isConnected,
      introMessagesRemaining,
      canSendMessage,
      messages,
    });
  } catch (error) {
    console.error("GET THREAD ERROR:", error);
    res.status(500).json({ message: "Failed to load chat thread" });
  }
};

// @route   POST /api/messages/send
// @desc    Send a message (enforces 4 introductory message limit before reply/connection, supports attachments)
// @access  Protected
exports.sendMessage = async (req, res) => {
  try {
    const { recipientId, content, attachmentUrl, attachmentName, attachmentType } = req.body;
    const senderId = req.user._id;

    if (!recipientId || (!content?.trim() && !attachmentUrl)) {
      return res.status(400).json({ message: "Recipient and message content or attachment are required" });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "Recipient user not found" });
    }

    // Check connection status
    const connection = await Connection.findOne({
      $or: [
        { requesterId: senderId, recipientId },
        { requesterId: recipientId, recipientId: senderId },
      ],
    });

    const isConnected = connection && connection.status === "accepted";

    if (!isConnected) {
      // Check if recipient has already replied back in this thread
      const repliesCount = await Message.countDocuments({ senderId: recipientId, recipientId: senderId });

      if (repliesCount === 0) {
        // Count messages sent by this sender to this recipient
        const count = await Message.countDocuments({ senderId, recipientId });
        if (count >= 4) {
          return res.status(403).json({
            message:
              "You have reached the 4-message introductory limit. Please wait for them to reply. Once they reply, the conversation will be completely unlocked!",
            limitReached: true,
          });
        }
      }
    }

    const message = await Message.create({
      senderId,
      recipientId,
      collegeId: req.user.collegeId || recipient.collegeId,
      content: content ? content.trim() : "",
      attachmentUrl: attachmentUrl || "",
      attachmentName: attachmentName || "",
      attachmentType: attachmentType || "",
      read: false,
    });

    res.status(201).json(message);
  } catch (error) {
    console.error("SEND MESSAGE ERROR:", error);
    res.status(500).json({ message: "Failed to deliver message" });
  }
};

// @route   GET /api/messages/conversations
// @desc    Get all active conversations for user sorted by most recent
// @access  Protected
exports.getConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const messages = await Message.find({
      $or: [{ senderId: currentUserId }, { recipientId: currentUserId }],
    })
      .sort({ createdAt: -1 })
      .populate("senderId", "name role currentCompany designation department profileImage")
      .populate("recipientId", "name role currentCompany designation department profileImage");

    // Group by other user and maintain most recent order
    const conversationMap = new Map();
    for (const msg of messages) {
      if (!msg.senderId || !msg.recipientId) continue;
      const isSender = msg.senderId._id.toString() === currentUserId.toString();
      const other = isSender ? msg.recipientId : msg.senderId;
      if (!other) continue;
      const otherId = other._id.toString();

      if (!conversationMap.has(otherId)) {
        conversationMap.set(otherId, {
          user: other,
          lastMessage:
            msg.content ||
            (msg.attachmentName ? `📎 ${msg.attachmentName}` : "Shared an attachment"),
          lastMessageAt: msg.createdAt,
          unreadCount: !isSender && !msg.read ? 1 : 0,
        });
      } else {
        if (!isSender && !msg.read) {
          const existing = conversationMap.get(otherId);
          existing.unreadCount = (existing.unreadCount || 0) + 1;
        }
      }
    }

    res.json(Array.from(conversationMap.values()));
  } catch (error) {
    console.error("GET CONVERSATIONS ERROR:", error);
    res.status(500).json({ message: "Failed to load conversations" });
  }
};
