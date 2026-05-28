import { ref, computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import socketService from '@/services/socketService';
import api from '@/services/api';

export function useStaffSupportChat() {
  const authStore = useAuthStore();
  const { t } = useI18n();

  const navigation = [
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
  ];
  const bottomNavigation = [
    { path: '/staff', icon: 'home', label: t('staff.nav_home') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ];

  const conversations = ref([]);
  const loadingConversations = ref(false);
  const searchQuery = ref('');

  const selectedStudent = ref(null);
  const messages = ref([]);
  const loadingMessages = ref(false);
  const newMessage = ref('');
  const isTyping = ref(false);
  const isStudentOnline = ref(false);
  const messagesContainer = ref(null);
  let typingTimeout = null;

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
      c.student.fullName.toLowerCase().includes(query) || 
      c.student.studentId.toLowerCase().includes(query)
    );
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
    if (selectedStudent.value) {
      socketService.leaveRoom(selectedStudent.value.id);
    }

    selectedStudent.value = conv.student;
    messages.value = [];
    
    conv.lastMessage.isRead = true;

    socketService.joinRoom(selectedStudent.value.id);
    checkOnlineStatus();
    
    loadingMessages.value = true;
    try {
      const response = await api.get(`/chat/${selectedStudent.value.id}/messages`);
      if (response.data.success) {
        messages.value = response.data.data.messages;
        scrollToBottom();
        api.put(`/chat/${selectedStudent.value.id}/read`).catch(console.error);
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      loadingMessages.value = false;
    }
  };

  const clearSelection = () => {
    if (selectedStudent.value) {
      socketService.leaveRoom(selectedStudent.value.id);
    }
    selectedStudent.value = null;
  };

  const sendMessage = () => {
    if (!newMessage.value.trim() || !selectedStudent.value) return;

    socketService.sendChatMessage({
      roomId: selectedStudent.value.id,
      receiverId: selectedStudent.value.id, 
      senderId: authStore.user.id,
      senderRole: authStore.user.role,
      text: newMessage.value.trim()
    });

    newMessage.value = '';
  };

  const handleTyping = () => {
    if (!selectedStudent.value) return;
    
    socketService.sendTyping(selectedStudent.value.id);
    if (typingTimeout) clearTimeout(typingTimeout);
  };

  const handleIncomingMessage = (msg) => {
    if (selectedStudent.value && msg.roomId === selectedStudent.value.id) {
      messages.value.push(msg);
      scrollToBottom();
      
      if (msg.senderRole === 'student') {
        api.put(`/chat/${selectedStudent.value.id}/read`).catch(console.error);
      }
    }
    
    updateConversationList(msg);
  };

  const updateConversationList = (msg) => {
    const existingIndex = conversations.value.findIndex(c => c.roomId === msg.roomId || c.student.id === msg.roomId);
    
    if (existingIndex !== -1) {
      const conv = conversations.value[existingIndex];
      conv.lastMessage = {
        message: msg.text || msg.message,
        createdAt: msg.timestamp || msg.createdAt,
        isRead: msg.senderRole !== 'student' || (selectedStudent.value && selectedStudent.value.id === msg.roomId),
        senderRole: msg.senderRole
      };
      conversations.value.splice(existingIndex, 1);
      conversations.value.unshift(conv);
    } else {
      fetchConversations();
    }
  };

  const handleTypingIndicator = (data) => {
    if (selectedStudent.value && data.roomId === selectedStudent.value.id) {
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
    if (selectedStudent.value && data.roomId === selectedStudent.value.id) {
      messages.value.forEach(m => {
        if (m.senderRole !== 'student' && !m.isRead) {
          m.isRead = true;
        }
      });
    }
    
    const existingIndex = conversations.value.findIndex(c => c.roomId === data.roomId || c.student.id === data.roomId);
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

    return () => {
      if (selectedStudent.value) {
        socketService.leaveRoom(selectedStudent.value.id);
      }
      socketService.off('chat:message', handleIncomingMessage);
      socketService.off('chat:typing', handleTypingIndicator);
      socketService.off('user:online', handleUserOnline);
      socketService.off('user:offline', handleUserOffline);
      socketService.off('chat:read_receipt', handleReadReceipt);
    };
  };

  return {
    navigation,
    bottomNavigation,
    conversations,
    loadingConversations,
    searchQuery,
    selectedStudent,
    messages,
    loadingMessages,
    newMessage,
    isTyping,
    isStudentOnline,
    messagesContainer,
    filteredConversations,
    formatTime,
    selectConversation,
    clearSelection,
    sendMessage,
    handleTyping,
    initListeners
  };
}
