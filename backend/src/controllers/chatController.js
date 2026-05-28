import prisma from '../prisma.js';

/**
 * @desc    Get all conversations (chat rooms) for the logged-in user
 * @route   GET /api/chat/conversations
 * @access  Private
 */
export const getConversations = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let rooms = [];

        if (userRole === 'staff' || userRole === 'admin') {
            // Staff/Admins want to see:
            // 1. All student support rooms (where the room ID is a student's user ID)
            // 2. Any other rooms they are explicitly a member of (e.g. staff-to-staff DMs)
            const students = await prisma.user.findMany({
                where: { role: 'student' },
                select: { id: true }
            });
            const studentIds = students.map(s => s.id);

            rooms = await prisma.chatRoom.findMany({
                where: {
                    OR: [
                        { id: { in: studentIds } },
                        {
                            members: {
                                some: { userId }
                            }
                        }
                    ]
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
        } else {
            // Students want to see:
            // 1. Their own support room (where room ID is their own user ID)
            // 2. Any other rooms they are explicitly a member of (DMs with other students, DMs with staff)
            rooms = await prisma.chatRoom.findMany({
                where: {
                    OR: [
                        { id: userId },
                        {
                            members: {
                                some: { userId }
                            }
                        }
                    ]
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
        }

        // Format conversations using Promise.all
        const formattedConversations = await Promise.all(rooms.map(async (room) => {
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

            // Check if this is a support room for the student
            const isStudentSupportRoom = (userRole === 'student' && room.id === userId);

            let otherMember = null;

            if (isStudentSupportRoom) {
                // Find the latest message sent by a staff member in this room
                const latestStaffMessage = await prisma.chatMessage.findFirst({
                    where: {
                        roomId: room.id,
                        sender: {
                            role: { in: ['staff', 'admin'] }
                        }
                    },
                    orderBy: { createdAt: 'desc' },
                    include: {
                        sender: {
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
                });

                if (latestStaffMessage && latestStaffMessage.sender) {
                    otherMember = latestStaffMessage.sender;
                } else {
                    // Fallback if no staff has replied yet
                    otherMember = {
                        id: 'support_staff',
                        fullName: 'Support Staff',
                        email: 'support@greenwich.edu.vn',
                        studentId: 'SUPPORT',
                        profilePhoto: null,
                        role: 'staff'
                    };
                }
            } else {
                // Find the other member.
                // In DMs, it's the member who is not the logged-in user.
                otherMember = room.members.find(m => m.userId !== userId)?.user || null;

                // Fallback: if we are in a student support room (room ID = student ID) and the logged-in user is staff
                // but the staff is not explicitly a member of the room, otherMember will be null.
                // In this case, the student is the member in the room.
                if (!otherMember && room.members.length > 0) {
                    otherMember = room.members[0].user;
                }
            }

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
        }));

        // Filter out duplicate conversations with the same student
        const filteredConversations = formattedConversations
            .filter((value, index, self) => 
                self.findIndex(t => t.student?.id === value.student?.id) === index
            )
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

        // Fetch user roles to determine if this is a student-staff support chat
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const targetUser = await prisma.user.findUnique({ where: { id: targetUserId } });

        if (!user || !targetUser) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isSupportChat = 
            (user.role === 'student' && (targetUser.role === 'staff' || targetUser.role === 'admin')) ||
            (targetUser.role === 'student' && (user.role === 'staff' || user.role === 'admin'));

        if (isSupportChat) {
            // For student-staff support chat, the room ID is ALWAYS the student's user ID
            const studentId = user.role === 'student' ? user.id : targetUser.id;

            // Check if room already exists
            let room = await prisma.chatRoom.findUnique({
                where: { id: studentId }
            });

            if (!room) {
                room = await prisma.chatRoom.create({
                    data: {
                        id: studentId,
                        isGroup: false,
                        name: 'Support Chat'
                    }
                });
            }

            // Ensure student is a member
            const studentMembership = await prisma.roomMember.findUnique({
                where: { roomId_userId: { roomId: studentId, userId: studentId } }
            });
            if (!studentMembership) {
                await prisma.roomMember.create({
                    data: { roomId: studentId, userId: studentId }
                }).catch(console.error);
            }

            // Ensure staff is a member
            const staffId = user.role === 'student' ? targetUser.id : user.id;
            const staffMembership = await prisma.roomMember.findUnique({
                where: { roomId_userId: { roomId: studentId, userId: staffId } }
            });
            if (!staffMembership) {
                await prisma.roomMember.create({
                    data: { roomId: studentId, userId: staffId }
                }).catch(console.error);
            }

            return res.json({
                success: true,
                data: { roomId: studentId }
            });
        }

        // Otherwise (student-to-student or staff-to-staff DM):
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
