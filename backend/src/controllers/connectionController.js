const Connection = require("../models/Connection");
const User = require("../models/User");

// @route   GET /api/connections/network
// @desc    Browse directory of verified alumni and students from same college
// @access  Protected
exports.getNetwork = async (req, res) => {
  try {
    const { role, department, search, batch } = req.query;
    const currentUserId = req.user._id;

    const query = {
      _id: { $ne: currentUserId },
      status: "approved",
    };

    if (req.user.collegeId) {
      query.collegeId = req.user.collegeId;
    } else if (req.user.collegeCode) {
      query.collegeCode = req.user.collegeCode.toUpperCase();
    }

    if (role && role !== "all") {
      query.role = role;
    } else {
      query.role = { $in: ["alumni", "student"] };
    }

    if (department && department !== "all") {
      query.department = department;
    }

    if (batch) {
      query.$or = [{ passingYear: Number(batch) }, { admissionYear: Number(batch) }];
    }

    if (search && search.trim()) {
      const reg = new RegExp(search.trim(), "i");
      query.$or = [
        { name: reg },
        { currentCompany: reg },
        { designation: reg },
        { skills: reg },
        { department: reg },
      ];
    }

    const members = await User.find(query)
      .select("name email role department branch admissionYear passingYear currentCompany designation skills bio profileImage resume linkedinUrl createdAt")
      .limit(60);

    // Fetch all connections involving current user in one query
    const userConnections = await Connection.find({
      $or: [{ requesterId: currentUserId }, { recipientId: currentUserId }],
    });

    // Map connection status to each member
    const enrichedMembers = members.map((m) => {
      const mObj = m.toObject();
      const conn = userConnections.find(
        (c) =>
          (c.requesterId.toString() === currentUserId.toString() && c.recipientId.toString() === m._id.toString()) ||
          (c.recipientId.toString() === currentUserId.toString() && c.requesterId.toString() === m._id.toString())
      );

      if (!conn) {
        mObj.connectionStatus = "none";
      } else if (conn.status === "accepted") {
        mObj.connectionStatus = "accepted";
        mObj.connectionId = conn._id;
      } else if (conn.requesterId.toString() === currentUserId.toString()) {
        mObj.connectionStatus = "pending";
        mObj.connectionId = conn._id;
      } else {
        mObj.connectionStatus = "incoming_pending";
        mObj.connectionId = conn._id;
      }

      return mObj;
    });

    res.json(enrichedMembers);
  } catch (error) {
    console.error("GET NETWORK ERROR:", error);
    res.status(500).json({ message: "Server error fetching campus network" });
  }
};

// @route   POST /api/connections/request
// @desc    Send a connection request to an alumnus or student
// @access  Protected
exports.sendRequest = async (req, res) => {
  try {
    const { recipientId, message } = req.body;

    if (!recipientId) {
      return res.status(400).json({ message: "Recipient ID is required" });
    }

    if (recipientId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot send connection request to yourself" });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: "Recipient user not found" });
    }

    const existingConn = await Connection.findOne({
      $or: [
        { requesterId: req.user._id, recipientId },
        { requesterId: recipientId, recipientId: req.user._id },
      ],
    });

    if (existingConn) {
      if (existingConn.status === "accepted") {
        return res.status(400).json({ message: "You are already connected" });
      }
      return res.status(400).json({ message: "A connection request is already pending" });
    }

    const newConnection = await Connection.create({
      requesterId: req.user._id,
      recipientId,
      collegeId: req.user.collegeId || recipient.collegeId,
      status: "pending",
      message: message || "Hi, I'd like to connect on Campus Connect!",
    });

    res.status(201).json({
      success: true,
      message: "Connection request sent successfully!",
      connection: newConnection,
    });
  } catch (error) {
    console.error("SEND CONNECTION ERROR:", error);
    res.status(500).json({ message: "Failed to send connection request" });
  }
};

// @route   PUT /api/connections/:id/respond
// @desc    Accept or reject connection request
// @access  Protected
exports.respondRequest = async (req, res) => {
  try {
    const { status } = req.body; // "accepted" or "rejected"
    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const connection = await Connection.findById(req.params.id);
    if (!connection) {
      return res.status(404).json({ message: "Connection request not found" });
    }

    if (connection.recipientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to respond to this request" });
    }

    connection.status = status;
    await connection.save();

    if (status === "accepted") {
      // Add each user to other's connections array
      await User.findByIdAndUpdate(connection.requesterId, {
        $addToSet: { connections: connection.recipientId },
      });
      await User.findByIdAndUpdate(connection.recipientId, {
        $addToSet: { connections: connection.requesterId },
      });
    }

    res.json({
      success: true,
      message: `Connection request ${status}`,
      connection,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to respond to connection request" });
  }
};

// @route   GET /api/connections/my
// @desc    Get user's accepted connections and pending incoming requests
// @access  Protected
exports.getMyConnections = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const [acceptedConns, pendingRequests, sentRequests] = await Promise.all([
      Connection.find({
        status: "accepted",
        $or: [{ requesterId: currentUserId }, { recipientId: currentUserId }],
      })
        .populate("requesterId", "name email role currentCompany designation department profileImage")
        .populate("recipientId", "name email role currentCompany designation department profileImage"),

      Connection.find({
        recipientId: currentUserId,
        status: "pending",
      }).populate("requesterId", "name email role currentCompany designation department profileImage"),

      Connection.find({
        requesterId: currentUserId,
        status: "pending",
      }).populate("recipientId", "name email role currentCompany designation department profileImage"),
    ]);

    // Format accepted connections to show the other person
    const connections = acceptedConns.map((c) => {
      const isRequester = c.requesterId && c.requesterId._id ? c.requesterId._id.toString() === currentUserId.toString() : false;
      const otherUser = isRequester ? c.recipientId : c.requesterId;
      return {
        connectionId: c._id,
        connectedAt: c.updatedAt,
        user: otherUser,
      };
    }).filter(c => c.user != null);

    res.json({
      connections,
      pendingRequests,
      sentRequests,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch connections" });
  }
};
