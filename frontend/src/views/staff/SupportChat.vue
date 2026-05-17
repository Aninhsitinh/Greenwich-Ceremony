<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.support_chat')"
  >
    <div class="min-h-screen bg-transparent pb-10">
      <div class="w-full max-w-7xl mx-auto px-4 py-8 space-y-10">
        <div class="h-[calc(100vh-theme(spacing.32)-env(safe-area-inset-bottom))] flex bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          
          <!-- Sidebar: Conversation List -->
          <ChatSidebar
            v-model:searchQuery="searchQuery"
            :loadingConversations="loadingConversations"
            :filteredConversations="filteredConversations"
            :selectedStudent="selectedStudent"
            :formatTime="formatTime"
            @select="selectConversation"
          />

          <!-- Main Chat Area -->
          <div class="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
            <template v-if="selectedStudent">
              <!-- Chat Header -->
              <ChatHeader
                :selectedStudent="selectedStudent"
                :isStudentOnline="isStudentOnline"
              />

              <!-- Messages List -->
              <ChatMessages
                ref="chatMessagesRef"
                :messages="messages"
                :loadingMessages="loadingMessages"
                :selectedStudent="selectedStudent"
                :isTyping="isTyping"
                :formatTime="formatTime"
              />

              <!-- Input Area -->
              <ChatInput
                v-model:newMessage="newMessage"
                @submit="sendMessage"
                @typing="handleTyping"
              />
            </template>

            <!-- Idle Empty State -->
            <ChatEmptyState v-else />
          </div>

        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useStaffSupportChat } from '@/composables/staff/useStaffSupportChat';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import ChatSidebar from '@/components/support-chat/ChatSidebar.vue';
import ChatHeader from '@/components/support-chat/ChatHeader.vue';
import ChatMessages from '@/components/support-chat/ChatMessages.vue';
import ChatInput from '@/components/support-chat/ChatInput.vue';
import ChatEmptyState from '@/components/support-chat/ChatEmptyState.vue';

const {
  navigation,
  bottomNavigation,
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
  sendMessage,
  handleTyping,
  initListeners
} = useStaffSupportChat();

const chatMessagesRef = ref(null);

// Sync messagesContainer reference to subcomponent DOM ref
watch(chatMessagesRef, (newRef) => {
  if (newRef) {
    messagesContainer.value = newRef.messagesContainer;
  }
});

let cleanupSocket = null;

onMounted(() => {
  cleanupSocket = initListeners();
});

onUnmounted(() => {
  if (cleanupSocket) cleanupSocket();
});
</script>
