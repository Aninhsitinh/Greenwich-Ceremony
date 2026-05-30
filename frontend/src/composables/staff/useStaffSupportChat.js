import { ref, computed, nextTick, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import socketService from '@/services/socketService';
import api from '@/services/api';

export function useStaffSupportChat() {
  const authStore = useAuthStore();
  const { t } = useI18n();

  const navigation = computed(() => [
    { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
    { path: '/staff/analytics', icon: 'analytics', label: t('staff.nav_analytics') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
    { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
    { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
    { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/staff', icon: 'home', label: t('staff.nav_home') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ]);

  const conversations = ref([]);
  const loadingConversations = ref(false);
  const searchQuery = ref('');
  const searchResults = ref([]);
  const searching = ref(false);

  const selectedStudent = ref(null); // Represents the selected contact
  const selectedRoomId = ref('');
  const messages = ref([]);
  const loadingMessages = ref(false);
  const newMessage = ref('');
  const isTyping = ref(false);
  const isStudentOnline = ref(false);
  const messagesContainer = ref(null);
  let typingTimeout = null;
  let searchTimeout = null;

  const checkOnlineStatus = () => {
    if (selectedStudent.value) {
      socketService.checkOnlineStatus([selectedStudent.value.id], (statusMap) => {
        isStudentOnline.value = statusMap[selectedStudent.value.id] || false;
      });
    }
  };

  // Fetch active conversations
  const fetchConversations = async () => {
    loadingConversations.value = true;
    try {
      const response = await api.get('/chat/conversations');
      if (response.data.success) {
        conversations.value = response.data.data;
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      loadingConversations.value = false;
    }
  };

  const filteredConversations = computed(() => {
    if (!searchQuery.value) return conversations.value;
    const query = searchQuery.value.toLowerCase();
    return conversations.value.filter(c =>
      c.student?.fullName?.toLowerCase().includes(query) ||
      c.student?.studentId?.toLowerCase().includes(query)
    );
  });

  // Search new contacts from API
  const searchNewContacts = async () => {
    if (!searchQuery.value.trim()) {
      searchResults.value = [];
      return;
    }
    searching.value = true;
    try {
      const response = await api.get(`/chat/users?query=${searchQuery.value}`);
      if (response.data.success) {
        searchResults.value = response.data.data;
      }
    } catch (error) {
      console.error('Failed to search contacts:', error);
    } finally {
      searching.value = false;
    }
  };

  watch(searchQuery, () => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      searchNewContacts();
    }, 400);
  });

  // Format timestamp
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();

    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    if (date.getFullYear() === now.getFullYear()) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return date.toLocaleDateString('en-US', { year: '2-digit', month: '2-digit', day: '2-digit' });
  };

  const scrollToBottom = async () => {
    await nextTick();
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  };

  const selectConversation = async (conv) => {
    if (selectedRoomId.value) {
      socketService.leaveRoom(selectedRoomId.value);
    }

    selectedStudent.value = conv.student;
    selectedRoomId.value = conv.roomId;
    messages.value = [];

    if (conv.lastMessage) {
      conv.lastMessage.isRead = true;
    }

    socketService.joinRoom(selectedRoomId.value);
    checkOnlineStatus();

    loadingMessages.value = true;
    try {
      const response = await api.get(`/chat/${selectedRoomId.value}/messages`);
      if (response.data.success) {
        messages.value = response.data.data.messages;
        scrollToBottom();
        api.put(`/chat/${selectedRoomId.value}/read`).catch(console.error);
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      loadingMessages.value = false;
    }
  };

  const startNewChat = async (user) => {
    try {
      const response = await api.post('/chat/rooms', { targetUserId: user.id });
      if (response.data.success) {
        const roomId = response.data.data.roomId;
        const newConv = {
          roomId,
          student: user,
          lastMessage: {
            message: 'No messages yet. Say hi!',
            createdAt: new Date().toISOString(),
            isRead: true,
            senderRole: 'system'
          }
        };

        const exists = conversations.value.some(c => c.roomId === roomId);
        if (!exists) {
          conversations.value.unshift(newConv);
        }

        selectConversation(newConv);
        searchQuery.value = '';
        searchResults.value = [];
      }
    } catch (error) {
      console.error('Failed to start new chat:', error);
    }
  };

  const clearSelection = () => {
    if (selectedRoomId.value) {
      socketService.leaveRoom(selectedRoomId.value);
    }
    selectedStudent.value = null;
    selectedRoomId.value = '';
  };

  const sendMessage = () => {
    if (!newMessage.value.trim() || !selectedRoomId.value) return;

    const payload = {
      roomId: selectedRoomId.value,
      receiverId: selectedStudent.value?.id,
      senderId: authStore.user.id,
      senderRole: authStore.user.role,
      text: newMessage.value.trim()
    };

    // Optimistic UI update
    messages.value.push({
      id: 'temp_' + Date.now(),
      ...payload,
      timestamp: new Date().toISOString(),
      isRead: false,
      isSending: true
    });
    scrollToBottom();

    socketService.sendChatMessage(payload);

    newMessage.value = '';
  };

  const sendAttachment = (attachmentData) => {
    if (!selectedRoomId.value) return;

    const payload = {
      roomId: selectedRoomId.value,
      receiverId: selectedStudent.value?.id,
      senderId: authStore.user.id,
      senderRole: authStore.user.role,
      text: '📸 Sent an image',
      attachments: [attachmentData.url]
    };

    // Optimistic UI update
    messages.value.push({
      id: 'temp_' + Date.now(),
      ...payload,
      timestamp: new Date().toISOString(),
      isRead: false,
      isSending: true
    });
    scrollToBottom();

    socketService.sendChatMessage(payload);
  };

  const handleTyping = () => {
    if (!selectedRoomId.value) return;

    socketService.sendTyping(selectedRoomId.value);
    if (typingTimeout) clearTimeout(typingTimeout);
  };

  const handleIncomingMessage = (msg) => {
    // Dedup: same message can arrive via room broadcast AND personal room broadcast
    if (selectedRoomId.value && msg.roomId === selectedRoomId.value) {
      // Optimistic update replacement for the sender
      if (msg.senderId === authStore.user.id) {
        const tempIndex = messages.value.findIndex(m =>
          m.isSending &&
          ((m.text && msg.text && m.text === msg.text) ||
            (m.attachments?.[0] && msg.attachments?.[0] && m.attachments[0] === msg.attachments[0]))
        );
        if (tempIndex !== -1) {
          messages.value.splice(tempIndex, 1, msg);
          scrollToBottom();
          updateConversationList(msg);
          return;
        }
      }

      const alreadyExists = messages.value.some(m => m.id === msg.id);
      if (!alreadyExists) {
        messages.value.push(msg);
        scrollToBottom();

        if (msg.senderId !== authStore.user.id) {
          api.put(`/chat/${selectedRoomId.value}/read`).catch(console.error);
        }
      }
    }

    updateConversationList(msg);
  };

  const handleCallEnded = (e) => {
    const { targetUserId, isVideo, duration, caller } = e.detail;
    if (!caller || !selectedRoomId.value) return;

    let durationStr = '';
    if (duration > 0) {
      const m = Math.floor(duration / 60);
      const s = duration % 60;
      durationStr = ` - ${m > 0 ? m + 'm ' : ''}${s}s`;
    } else {
      durationStr = ' - Missed';
    }

    const text = isVideo ? `📹 Video Call${durationStr}` : `📞 Audio Call${durationStr}`;

    sendMessageText(text);
  };

  const sendMessageText = (text) => {
    const payload = {
      roomId: selectedRoomId.value,
      receiverId: selectedStudent.value?.id,
      senderId: authStore.user.id,
      senderRole: authStore.user.role,
      text: text
    };

    messages.value.push({
      id: 'temp_' + Date.now(),
      ...payload,
      timestamp: new Date().toISOString(),
      isRead: false,
      isSending: true
    });
    scrollToBottom();

    socketService.sendChatMessage(payload);
  };

  const updateConversationList = (msg) => {
    const existingIndex = conversations.value.findIndex(c => c.roomId === msg.roomId);

    if (existingIndex !== -1) {
      const conv = conversations.value[existingIndex];
      conv.lastMessage = {
        message: msg.text || msg.message,
        createdAt: msg.timestamp || msg.createdAt,
        isRead: msg.senderId === authStore.user.id || (selectedRoomId.value && selectedRoomId.value === msg.roomId),
        senderRole: msg.senderRole
      };
      conversations.value.splice(existingIndex, 1);
      conversations.value.unshift(conv);
    } else {
      fetchConversations();
    }
  };

  const handleTypingIndicator = (data) => {
    if (selectedRoomId.value && data.roomId === selectedRoomId.value) {
      isTyping.value = true;
      if (typingTimeout) clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {
        isTyping.value = false;
      }, 3000);
    }
  };

  const handleUserOnline = (data) => {
    if (selectedStudent.value && selectedStudent.value.id === data.userId) {
      isStudentOnline.value = true;
    }
  };

  const handleUserOffline = (data) => {
    if (selectedStudent.value && selectedStudent.value.id === data.userId) {
      isStudentOnline.value = false;
    }
  };

  const handleReadReceipt = (data) => {
    if (selectedRoomId.value && data.roomId === selectedRoomId.value) {
      messages.value.forEach(m => {
        if (m.senderId === authStore.user.id && !m.isRead) {
          m.isRead = true;
        }
      });
    }

    const existingIndex = conversations.value.findIndex(c => c.roomId === data.roomId);
    if (existingIndex !== -1) {
      conversations.value[existingIndex].lastMessage.isRead = true;
    }
  };

  const initListeners = () => {
    if (!socketService.isConnected()) {
      socketService.connect(authStore.token, authStore.user?.id);
    }

    fetchConversations();

    socketService.on('chat:message', handleIncomingMessage);
    socketService.on('chat:typing', handleTypingIndicator);
    socketService.on('user:online', handleUserOnline);
    socketService.on('user:offline', handleUserOffline);
    socketService.on('chat:read_receipt', handleReadReceipt);
    window.addEventListener('call-ended', handleCallEnded);

    return () => {
      if (selectedRoomId.value) {
        socketService.leaveRoom(selectedRoomId.value);
      }
      socketService.off('chat:message', handleIncomingMessage);
      socketService.off('chat:typing', handleTypingIndicator);
      socketService.off('user:online', handleUserOnline);
      socketService.off('user:offline', handleUserOffline);
      socketService.off('chat:read_receipt', handleReadReceipt);
      window.removeEventListener('call-ended', handleCallEnded);
    };
  };

  // Helper to trigger custom WebRTC call events
  const initiateCall = (isVideoCall = false) => {
    if (!selectedStudent.value) return;

    window.dispatchEvent(new CustomEvent('initiate-call', {
      detail: {
        targetUserId: selectedStudent.value.id,
        targetUserName: selectedStudent.value.fullName,
        targetUserPhoto: selectedStudent.value.profilePhoto,
        isVideo: isVideoCall
      }
    }));
  };

  return {
    navigation,
    bottomNavigation,
    conversations,
    loadingConversations,
    searchQuery,
    searchResults,
    searching,
    selectedStudent,
    selectedRoomId,
    messages,
    loadingMessages,
    newMessage,
    isTyping,
    isStudentOnline,
    messagesContainer,
    filteredConversations,
    formatTime,
    selectConversation,
    startNewChat,
    clearSelection,
    sendMessage,
    sendAttachment,
    handleTyping,
    initListeners,
    initiateCall
  };
}
