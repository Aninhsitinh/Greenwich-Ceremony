import { ref, computed, nextTick, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import socketService from '@/services/socketService';
import api from '@/services/api';

export function useStudentChat() {
  const authStore = useAuthStore();
  const { t } = useI18n();
  const roomId = computed(() => authStore.user?.id || authStore.user?.id);

  const messages = ref([]);
  const newMessage = ref('');
  const loadingHistory = ref(false);
  const staffTyping = ref(false);
  let typingTimeout = null;

  // Dynamically compute the active staff name and avatar based on the most recent message from staff
  const activeStaff = computed(() => {
      for (let i = messages.value.length - 1; i >= 0; i--) {
          const msg = messages.value[i];
          if (msg.senderRole !== 'student') {
              const senderObj = (msg.sender && typeof msg.sender === 'object') ? msg.sender : null;
              
              const name = senderObj?.fullName || (typeof msg.sender === 'string' ? msg.sender : null) || 'Staff Support';
              const avatar = senderObj?.profilePhoto || msg.profilePhoto || null;
              const id = msg.senderId && typeof msg.senderId === 'object' ? msg.senderId.id : msg.senderId;

              return {
                  id: id || null,
                  name,
                  avatar
              };
          }
      }
      return { id: null, name: 'Staff Support', avatar: null };
  });

  const isStaffOnline = ref(false);

  const checkOnlineStatus = () => {
      if (activeStaff.value.id) {
          socketService.checkOnlineStatus([activeStaff.value.id], (statusMap) => {
              isStaffOnline.value = statusMap[activeStaff.value.id] || false;
          });
      }
  };

  watch(() => activeStaff.value.id, (newId) => {
      if (newId) checkOnlineStatus();
  });

  const lastMessage = computed(() => {
      if (messages.value.length === 0) return null;
      return messages.value[messages.value.length - 1];
  });

  const lastMessageText = computed(() => lastMessage.value?.text || lastMessage.value?.message || 'No messages yet');
  const lastMessageTime = computed(() => lastMessage.value ? formatTime(lastMessage.value.timestamp || lastMessage.value.createdAt) : '');
  const lastMessageSender = computed(() => lastMessage.value?.senderRole || '');

  const fetchChatHistory = async (scrollCallback) => {
      if (!roomId.value) return;
      
      loadingHistory.value = true;
      
      try {
          const response = await api.get(`/chat/${roomId.value}/messages`);
          if (response.data.success) {
              messages.value = response.data.data.messages;
              checkOnlineStatus();
              if (scrollCallback) nextTick(scrollCallback);
              markMessagesAsRead();
          }
      } catch (error) {
          console.error('Failed to load chat history:', error);
      } finally {
          loadingHistory.value = false;
      }
  };

  const markMessagesAsRead = () => {
      if (messages.value.some(m => !m.isRead && m.senderRole !== 'student')) {
          api.put(`/chat/${roomId.value}/read`).catch(console.error);
      }
  };

  const formatTime = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      const now = new Date();
      
      if (date.toDateString() === now.toDateString()) {
          return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      }
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const sendMessage = () => {
    if (!newMessage.value.trim() || !roomId.value) return;

    const text = newMessage.value.trim();

    socketService.sendChatMessage({
      roomId: roomId.value,
      senderId: authStore.user.id || authStore.user.id,
      senderRole: authStore.user.role,
      text: text
    });

    newMessage.value = '';
  };

  const handleTyping = () => {
      if (!roomId.value) return;
      socketService.sendTyping(roomId.value);
      if (typingTimeout) clearTimeout(typingTimeout);
  };

  const handleIncomingMessage = (msg, scrollCallback) => {
      if (msg.roomId === roomId.value) {
          messages.value.push(msg);
          if (scrollCallback) nextTick(scrollCallback);
          
          if (msg.senderRole !== 'student') {
              api.put(`/chat/${roomId.value}/read`).catch(console.error);
          }
      }
  };

  const handleTypingIndicator = (data) => {
      if (data.roomId === roomId.value) {
          staffTyping.value = true;
          if (typingTimeout) clearTimeout(typingTimeout);
          typingTimeout = setTimeout(() => {
              staffTyping.value = false;
          }, 3000);
      }
  };

  const handleUserOnline = (data) => {
      if (activeStaff.value.id === data.userId) {
          isStaffOnline.value = true;
      }
  };

  const handleUserOffline = (data) => {
      if (activeStaff.value.id === data.userId) {
          isStaffOnline.value = false;
      }
  };

  const handleReadReceipt = (data) => {
      if (data.roomId === roomId.value) {
          messages.value.forEach(m => {
              if (m.senderRole === 'student' && !m.isRead) {
                  m.isRead = true;
              }
          });
      }
  };

  const connectStudentSocket = (scrollCallback) => {
      if (!socketService.isConnected()) {
          socketService.connect(authStore.token, authStore.user?.id || authStore.user?.id);
      }
      if (roomId.value) {
          socketService.joinRoom(roomId.value);
      }
      fetchChatHistory(scrollCallback);
      
      const msgHandler = (msg) => handleIncomingMessage(msg, scrollCallback);
      socketService.on('chat:message', msgHandler);
      socketService.on('chat:typing', handleTypingIndicator);
      socketService.on('user:online', handleUserOnline);
      socketService.on('user:offline', handleUserOffline);
      socketService.on('chat:read_receipt', handleReadReceipt);

      return () => {
        if (roomId.value) {
            socketService.leaveRoom(roomId.value);
        }
        socketService.off('chat:message', msgHandler);
        socketService.off('chat:typing', handleTypingIndicator);
        socketService.off('user:online', handleUserOnline);
        socketService.off('user:offline', handleUserOffline);
        socketService.off('chat:read_receipt', handleReadReceipt);
      };
  };

  // Navigation config
  const navigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_dashboard') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket') },
    { path: '/student/invitations', icon: 'mail', label: t('student.nav_invitations', 'Invitations') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats') },
    { path: '/student/gown-collection', icon: 'checkroom', label: t('student.nav_gown') },
    { path: '/student/booking-confirmation', icon: 'payments', label: t('student.nav_payments') },
    { path: '/student/chat', icon: 'support_agent', label: t('student.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_home') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket_short') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats_short') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') }
  ]);

  return {
    authStore,
    messages,
    newMessage,
    loadingHistory,
    staffTyping,
    activeStaff,
    isStaffOnline,
    lastMessageText,
    lastMessageTime,
    lastMessageSender,
    fetchChatHistory,
    markMessagesAsRead,
    formatTime,
    sendMessage,
    handleTyping,
    connectStudentSocket,
    navigation,
    bottomNavigation
  };
}
