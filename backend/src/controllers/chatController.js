import prisma from '../prisma.js';

/**
 * Facebook Messenger Architecture:
 * - Each pair of users has exactly ONE chat room (DM)
 * - No "support rooms" — every conversation is a direct 1:1 between two users
 * - If a room already exists between User A and User B, reuse it always
 * - The conversation list shows all rooms the user is a member of
 */

/**
 * @desc    Get all conversations for the logged-in user (Facebook Messenger style)
 * @route   GET /api/chat/conversations
 * @access  Private
 */
export const getConversations = async (req, res) => {
    try {
        const userId = req.user.id;

        // Find all rooms where this user is a member
        const rooms = await prisma.chatRoom.findMany({
            where: {
                members: {
                    some: { userId }
                }
            },
            include: {
                members: {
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
        });

        // Format conversations — show the OTHER user's info (like Facebook Messenger)
        const formattedConversations = rooms.map((room) => {
            const lastMsg = room.messages[0];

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

            // Find the other member in the room (not me)
            const otherMember = room.members.find(m => m.userId !== userId)?.user || null;
            
            if (!otherMember) return null; // Skip invalid/legacy rooms

            return {
                roomId: room.id,
                isGroup: room.isGroup,
                name: room.name || otherMember?.fullName || 'Chat Room',
                student: {
                    id: otherMember.id,
                    fullName: otherMember.fullName,
                    email: otherMember.email,
                    studentId: otherMember.studentId,
                    profilePhoto: otherMember.profilePhoto,
                    role: otherMember.role
                },
                lastMessage: lastMessageObj
            };
        }).filter(Boolean); // Remove null entries (legacy rooms)

        // Sort by last message time (newest first)
        formattedConversations.sort((a, b) =>
            new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
        );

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
 * @desc    Get or create a DM room between two users (Facebook Messenger style)
 *          If a room already exists between these two users, return it.
 *          Never creates duplicate rooms.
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

        if (userId === targetUserId) {
            return res.status(400).json({ success: false, message: 'Cannot create a chat with yourself' });
        }

        // Verify target user exists
        const targetUser = await prisma.user.findUnique({ where: { id: targetUserId } });
        if (!targetUser) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Campus isolation: users cannot chat across campuses
        if (targetUser.campus !== req.user.campus) {
            return res.status(403).json({ success: false, message: 'Không thể kết nối trò chuyện với người dùng thuộc cơ sở khác' });
        }

        // Check if a DM room already exists between these two users
        // A DM room has: isGroup=false, both users are members, and exactly 2 members
        const existingRooms = await prisma.chatRoom.findMany({
            where: {
                isGroup: false,
                AND: [
                    { members: { some: { userId: userId } } },
                    { members: { some: { userId: targetUserId } } }
                ]
            },
            include: {
                members: true
            }
        });

        // Find the first room that has exactly these 2 members (true DM)
        const dmRoom = existingRooms.find(room =>
            room.members.length === 2
        );

        if (dmRoom) {
            // Room already exists — reuse it (like Facebook Messenger)
            return res.json({
                success: true,
                data: { roomId: dmRoom.id }
            });
        }

        // No existing DM room — create one
        const newRoom = await prisma.chatRoom.create({
            data: {
                isGroup: false,
                name: null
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
                campus: req.user.campus,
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

        // Allow staff/admin/mc to read any internal room even if not explicit member
        if (!membership && req.user.role !== 'staff' && req.user.role !== 'admin' && req.user.role !== 'mc') {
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
                // Emit read receipt to the room AND to sender's personal rooms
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
