<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.support_chat')"
  >
    <div class="h-[calc(100vh-theme(spacing.16)-env(safe-area-inset-bottom))] lg:h-[calc(100vh-0px)] flex bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden m-4 lg:m-6">
        
      <!-- Sidebar: Conversation List -->
      <ChatSidebar
        :activeStaff="activeStaff"
        :lastMessageTime="lastMessageTime"
        :lastMessageSender="lastMessageSender"
        :lastMessageText="lastMessageText"
      />

      <!-- Main Chat Area -->
      <div class="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900 relative">
        
        <!-- Header -->
        <ChatHeader
          :activeStaff="activeStaff"
          :isStaffOnline="isStaffOnline"
          :getFileUrl="getFileUrl"
        />

        <!-- Messages Area -->
        <ChatMessagesArea
          ref="messagesAreaComponent"
          :messages="messages"
          :loadingHistory="loadingHistory"
          :staffTyping="staffTyping"
          :formatTime="formatTime"
          :getFileUrl="getFileUrl"
        />

        <!-- Input Area -->
        <ChatInputArea
          v-model="newMessage"
          @typing="handleTyping"
          @send="sendMessage"
        />
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { getFileUrl } from '@/services/api';
import { useStudentChat } from '@/composables/student/useStudentChat';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import ChatSidebar from '@/components/chat/ChatSidebar.vue';
import ChatHeader from '@/components/chat/ChatHeader.vue';
import ChatMessagesArea from '@/components/chat/ChatMessagesArea.vue';
import ChatInputArea from '@/components/chat/ChatInputArea.vue';

const {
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
  formatTime,
  sendMessage,
  handleTyping,
  connectStudentSocket,
  navigation,
  bottomNavigation
} = useStudentChat();

const messagesAreaComponent = ref(null);

const scrollToBottom = () => {
  const container = messagesAreaComponent.value?.messagesContainer;
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
};

let cleanup = null;

onMounted(() => {
    if (authStore.isAuthenticated && authStore.user?.role === 'student') {
        cleanup = connectStudentSocket(scrollToBottom);
    }
});

watch(() => authStore.isAuthenticated, (newVal) => {
    if (newVal && authStore.user?.role === 'student') {
        if (cleanup) cleanup();
        cleanup = connectStudentSocket(scrollToBottom);
    }
});

onUnmounted(() => {
    if (cleanup) cleanup();
});

watch(messages, () => {
  scrollToBottom();
}, { deep: true });
</script>
