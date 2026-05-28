import prisma from '../prisma.js';

/**
 * @desc    Get all conversations (chat rooms) for the logged-in user
 * @route   GET /api/chat/conversations
 * @access  Private
 */
export const getConversations = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch all room memberships for this user
        const memberships = await prisma.roomMember.findMany({
            where: { userId },
            include: {
                room: {
                    include: {
                        members: {
                            where: {
                                userId: { not: userId } // get other members
                            },
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        email: true,
                                        studentId: true,
                                        profilePhoto: true,
                                        role: true
                                    }
                                }
                            }
                        },
                        messages: {
                            orderBy: { createdAt: 'desc' },
                            take: 1
                        }
                    }
                }
            }
        });

        // Map memberships to conversation objects
        const formattedConversations = memberships
            .map(m => {
                const room = m.room;
                const lastMsg = room.messages[0];
                
                // Allow empty rooms if created new, but default lastMsg to a placeholder if empty
                const lastMessageObj = lastMsg ? {
                    message: lastMsg.message,
                    createdAt: lastMsg.createdAt,
                    isRead: lastMsg.isRead || lastMsg.senderId === userId,
                    senderRole: lastMsg.senderRole
                } : {
                    message: 'No messages yet. Say hi!',
                    createdAt: room.createdAt,
                    isRead: true,
                    senderRole: 'system'
                };

                // For DMs, the other member is the contact user
                const otherMember = room.members[0]?.user || null;

                return {
                    roomId: room.id,
                    isGroup: room.isGroup,
                    name: room.name || otherMember?.fullName || 'Chat Room',
                    student: otherMember ? {
                        id: otherMember.id,
                        fullName: otherMember.fullName,
                        email: otherMember.email,
                        studentId: otherMember.studentId,
                        profilePhoto: otherMember.profilePhoto,
                        role: otherMember.role
                    } : {
                        id: 'system',
                        fullName: 'System',
                        email: 'system@g.com',
                        studentId: 'SYSTEM',
                        profilePhoto: null,
                        role: 'system'
                    },
                    lastMessage: lastMessageObj
                };
            })
            .sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));

        res.json({
            success: true,
            data: formattedConversations
        });

    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch conversations',
            error: error.message
        });
    }
};

/**
 * @desc    Get or create a DM room between two users
 * @route   POST /api/chat/rooms
 * @access  Private
 */
export const createOrGetRoom = async (req, res) => {
    try {
        const userId = req.user.id;
        const { targetUserId } = req.body;

        if (!targetUserId) {
            return res.status(400).json({ success: false, message: 'Target user ID is required' });
        }

        // Check if DM room already exists between these two users
        const existingRooms = await prisma.chatRoom.findMany({
            where: {
                isGroup: false,
                members: {
                    some: { userId: userId }
                }
            },
            include: {
                members: true
            }
        });

        const dmRoom = existingRooms.find(room => 
            room.members.some(member => member.userId === targetUserId)
        );

        if (dmRoom) {
            return res.json({
                success: true,
                data: { roomId: dmRoom.id }
            });
        }

        // Create new DM room
        const newRoom = await prisma.chatRoom.create({
            data: {
                isGroup: false,
                name: null // will be resolved to other user's name dynamically
            }
        });

        // Add both members
        await prisma.roomMember.createMany({
            data: [
                { roomId: newRoom.id, userId: userId },
                { roomId: newRoom.id, userId: targetUserId }
            ]
        });

        res.status(201).json({
            success: true,
            data: { roomId: newRoom.id }
        });
    } catch (error) {
        console.error('Error creating or retrieving room:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to initialize chat room',
            error: error.message
        });
    }
};

/**
 * @desc    Search for users to start a chat with
 * @route   GET /api/chat/users
 * @access  Private
 */
export const searchUsers = async (req, res) => {
    try {
        const userId = req.user.id;
        const { query } = req.query;

        if (!query) {
            return res.json({ success: true, data: [] });
        }

        const users = await prisma.user.findMany({
            where: {
                id: { not: userId },
                OR: [
                    { fullName: { contains: query, mode: 'insensitive' } },
                    { email: { contains: query, mode: 'insensitive' } },
                    { studentId: { contains: query, mode: 'insensitive' } }
                ]
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                studentId: true,
                profilePhoto: true,
                role: true
            },
            take: 15
        });

        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Error searching users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to search users'
        });
    }
};

/**
 * @desc    Get chat history for a specific room
 * @route   GET /api/chat/:roomId/messages
 * @access  Private
 */
export const getMessages = async (req, res) => {
    try {
        const { roomId } = req.params;
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;

        // Check if user is a member of this chat room
        const membership = await prisma.roomMember.findUnique({
            where: {
                roomId_userId: { roomId, userId }
            }
        });

        // Allow staff/admin to read any room even if not explicit member
        if (!membership && req.user.role !== 'staff' && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this chat room'
            });
        }

        const skip = (page - 1) * limit;

        const messages = await prisma.chatMessage.findMany({
            where: { roomId },
            orderBy: { createdAt: 'asc' }, // Chronological order
            skip,
            take: limit,
            include: {
                sender: {
                    select: { fullName: true, role: true, profilePhoto: true }
                },
                receiver: {
                    select: { fullName: true, role: true, profilePhoto: true }
                }
            }
        });

        const totalMessages = await prisma.chatMessage.count({ where: { roomId } });

        res.json({
            success: true,
            data: {
                messages,
                pagination: {
                    total: totalMessages,
                    page,
                    pages: Math.ceil(totalMessages / limit)
                }
            }
        });
    } catch (error) {
        console.error('Error fetching chat messages:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch messages',
            error: error.message
        });
    }
};

/**
 * @desc    Mark messages as read
 * @route   PUT /api/chat/:roomId/read
 * @access  Private
 */
export const markAsRead = async (req, res) => {
    try {
        const { roomId } = req.params;
        const userId = req.user.id;

        // Mark all messages in this room not sent by the current user as read
        const result = await prisma.chatMessage.updateMany({
            where: {
                roomId,
                senderId: { not: userId },
                isRead: false
            },
            data: { isRead: true }
        });

        if (result.count > 0) {
            const io = req.app.get('io');
            if (io) {
                io.to(roomId).emit('chat:read_receipt', {
                    roomId,
                    readBy: userId,
                    readAt: new Date()
                });
            }
        }

        res.json({
            success: true,
            message: 'Messages marked as read'
        });
    } catch (error) {
        console.error('Error marking messages as read:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark messages as read',
            error: error.message
        });
    }
};
