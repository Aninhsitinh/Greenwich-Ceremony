<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.support_chat')"
  >
    <!--
      Mobile: two-panel approach
        panel 0 = conversation list  (shown when !selectedStudent on mobile)
        panel 1 = chat window        (shown when  selectedStudent on mobile)
      Desktop: both panels side-by-side always
    -->
    <div class="flex h-[calc(100dvh-var(--header-h,3.5rem)-env(safe-area-inset-bottom)-4.5rem)] lg:h-[calc(100vh-3.5rem)] bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl lg:rounded-[2.5rem] lg:mx-6 lg:mb-6 lg:shadow-sm lg:border lg:border-gray-200/50 lg:dark:border-white/5 overflow-hidden">

      <!-- ── PANEL 1: Conversation List ──────────────────────────── -->
      <div
        :class="[
          'flex flex-col bg-white/40 dark:bg-white/5 backdrop-blur-md border-r border-gray-200/50 dark:border-white/5 transition-all duration-300',
          // Mobile: full width when no chat open, hidden when chat open
          'w-full lg:w-80 xl:w-96',
          selectedStudent ? 'hidden lg:flex' : 'flex'
        ]"
      >
        <!-- Header -->
        <div class="p-4 border-b border-gray-200/50 dark:border-white/5 flex-shrink-0">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-3">{{ $t('staff.chat_view.active_chats') }}</h2>
          <div class="relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">search</span>
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="$t('staff.chat_view.search_students')"
              class="w-full pl-9 pr-4 py-2 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl text-sm focus:bg-white dark:focus:bg-black/40 focus:border-[#003087] dark:focus:border-blue-500 focus:ring-0 transition-colors text-gray-900 dark:text-white placeholder-gray-400 backdrop-blur-sm"
            />
          </div>
        </div>

        <!-- List -->
        <div class="flex-1 overflow-y-auto">
          <div v-if="loadingConversations" class="flex justify-center p-10">
            <div class="w-8 h-8 rounded-full border-4 border-[#003087] dark:border-blue-500 border-t-transparent animate-spin"></div>
          </div>

          <div v-else>
            <!-- Search Results (Search contacts to start new chat) -->
            <div v-if="searchQuery.trim() && searchResults.length > 0" class="border-b border-gray-200/50 dark:border-white/5 pb-2">
              <h3 class="text-xs font-bold text-gray-400 dark:text-gray-500 px-4 py-2 uppercase tracking-wider">
                {{ $t('chat.new_contacts', 'Start New Chat') }}
              </h3>
              <button
                v-for="user in searchResults"
                :key="user.id"
                @click="startNewChat(user)"
                class="w-full text-left p-3 hover:bg-white/50 dark:hover:bg-white/5 transition-colors border-none bg-transparent flex items-center gap-3 cursor-pointer"
              >
                <div class="w-8 h-8 rounded-full bg-[#003087]/10 dark:bg-blue-900/30 flex items-center justify-center text-[#003087] dark:text-blue-400 font-bold text-xs overflow-hidden flex-shrink-0">
                  <img v-if="user.profilePhoto" :src="getFileUrl(user.profilePhoto)" class="w-full h-full object-cover" />
                  <span v-else>{{ user.fullName?.charAt(0).toUpperCase() }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <h4 class="font-semibold text-gray-900 dark:text-white text-xs truncate">{{ user.fullName }}</h4>
                  <p class="text-[10px] text-gray-500 truncate">{{ user.studentId || user.role }}</p>
                </div>
              </button>
            </div>

            <!-- Active Conversations Header -->
            <h3 v-if="searchQuery.trim()" class="text-xs font-bold text-gray-400 dark:text-gray-500 px-4 py-2 uppercase tracking-wider mt-2">
              {{ $t('chat.active_chats', 'Active Chats') }}
            </h3>

            <div v-if="filteredConversations.length === 0 && !searchQuery.trim()" class="flex flex-col items-center justify-center p-10 text-center text-gray-400">
              <span class="material-symbols-outlined text-5xl mb-3 opacity-40">forum</span>
              <p class="text-sm font-medium">{{ $t('staff.chat_view.no_conversations') }}</p>
            </div>

            <div v-else>
              <button
                v-for="conv in filteredConversations"
                :key="conv.student.id"
              @click="handleSelectConversation(conv)"
              :class="[
                'w-full text-left p-4 border-b border-gray-200/50 dark:border-white/5 hover:bg-white/50 dark:hover:bg-white/5 transition-colors border-l-4',
                selectedStudent?.id === conv.student.id
                  ? 'bg-blue-50/50 dark:bg-blue-900/20 border-l-[#003087] dark:border-l-blue-500'
                  : 'border-l-transparent'
              ]"
            >
              <div class="flex items-start gap-3">
                <!-- Avatar -->
                <div class="w-10 h-10 rounded-full bg-[#003087]/10 dark:bg-blue-900/30 flex items-center justify-center text-[#003087] dark:text-blue-400 font-bold text-sm flex-shrink-0">
                  <img
                    v-if="conv.student.profilePhoto"
                    :src="getFileUrl(conv.student.profilePhoto)"
                    :alt="conv.student.fullName"
                    class="w-full h-full rounded-full object-cover"
                  />
                  <span v-else>{{ conv.student.fullName?.charAt(0).toUpperCase() }}</span>
                </div>

                <!-- Info -->
                <div class="flex-1 min-w-0">
                  <div class="flex justify-between items-center mb-0.5">
                    <h3 class="font-semibold text-gray-900 dark:text-white text-sm truncate pr-2">{{ conv.student.fullName }}</h3>
                    <span class="text-[11px] text-gray-400 whitespace-nowrap">{{ formatTime(conv.lastMessage.createdAt) }}</span>
                  </div>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{{ conv.student.studentId }}</p>
                  <div class="flex items-center justify-between gap-2">
                    <p class="text-xs text-gray-400 dark:text-gray-500 truncate">
                      <span v-if="conv.lastMessage.senderRole !== 'student'" class="font-semibold mr-0.5">{{ $t('staff.chat_view.you') }}:</span>
                      {{ conv.lastMessage.message }}
                    </p>
                    <div v-if="!conv.lastMessage.isRead && conv.lastMessage.senderRole === 'student'" class="w-2 h-2 rounded-full bg-[#003087] dark:bg-blue-500 flex-shrink-0"></div>
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

      <!-- ── PANEL 2: Chat Window ─────────────────────────────────── -->
      <div
        :class="[
          'flex-1 flex flex-col bg-white/20 dark:bg-black/10 min-w-0 backdrop-blur-md',
          // Mobile: full width when chat open, hidden when showing list
          selectedStudent ? 'flex' : 'hidden lg:flex'
        ]"
      >
        <template v-if="selectedStudent">
          <!-- Mobile back button + chat header -->
          <div class="flex items-center bg-white/40 dark:bg-white/5 backdrop-blur-md border-b border-gray-200/50 dark:border-white/5 shadow-sm z-10 flex-shrink-0">
            <!-- Back button (mobile only) -->
            <button
              @click="clearSelection"
              class="lg:hidden flex items-center justify-center w-10 h-10 ml-2 rounded-xl text-gray-500 hover:bg-white/50 dark:hover:bg-white/10 transition-colors flex-shrink-0"
              aria-label="Back to conversations"
            >
              <span class="material-symbols-outlined text-xl">arrow_back</span>
            </button>

            <!-- Student info -->
            <div class="flex items-center gap-3 px-3 py-3 flex-1 min-w-0">
              <div class="relative flex-shrink-0">
                <div class="w-9 h-9 rounded-full bg-[#003087]/10 dark:bg-blue-900/30 flex items-center justify-center text-[#003087] dark:text-blue-400 font-bold text-sm overflow-hidden">
                  <img
                    v-if="selectedStudent.profilePhoto"
                    :src="getFileUrl(selectedStudent.profilePhoto)"
                    :alt="selectedStudent.fullName"
                    class="w-full h-full object-cover"
                  />
                  <span v-else>{{ selectedStudent.fullName?.charAt(0).toUpperCase() }}</span>
                </div>
                <div
                  class="absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-white dark:border-gray-800 rounded-full"
                  :class="isStudentOnline ? 'bg-green-500' : 'bg-gray-400'"
                ></div>
              </div>
              <div class="min-w-0 flex-1">
                <h3 class="font-bold text-gray-900 dark:text-white text-sm truncate">{{ selectedStudent.fullName }}</h3>
                <p class="text-xs text-gray-500 dark:text-gray-400">
                  <span :class="isStudentOnline ? 'text-green-500 font-medium' : ''">{{ isStudentOnline ? $t('staff.chat_view.online') : $t('staff.chat_view.offline') }}</span>
                  • {{ selectedStudent.studentId }}
                </p>
              </div>

              <!-- WebRTC Audio/Video Call Buttons -->
              <div class="flex items-center gap-1 px-2">
                <button 
                  @click="initiateCall(false)" 
                  class="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-white/50 dark:hover:bg-white/10 cursor-pointer border-none bg-transparent transition-colors"
                  title="Audio Call"
                >
                  <span class="material-symbols-outlined text-[20px]">call</span>
                </button>
                <button 
                  @click="initiateCall(true)" 
                  class="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-white/50 dark:hover:bg-white/10 cursor-pointer border-none bg-transparent transition-colors"
                  title="Video Call"
                >
                  <span class="material-symbols-outlined text-[20px]">videocam</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Messages -->
          <ChatMessages
            ref="chatMessagesRef"
            :messages="messages"
            :loadingMessages="loadingMessages"
            :selectedStudent="selectedStudent"
            :isTyping="isTyping"
            :formatTime="formatTime"
          />

          <!-- Input -->
          <ChatInput
            v-model:newMessage="newMessage"
            @submit="sendMessage"
            @send-attachment="sendAttachment"
            @typing="handleTyping"
          />
        </template>

        <!-- Empty state (desktop only, when no chat selected) -->
        <ChatEmptyState v-else class="hidden lg:flex" />
      </div>

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useStaffSupportChat } from '@/composables/staff/useStaffSupportChat';
import { getFileUrl } from '@/services/api';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import ChatMessages from '@/components/support-chat/ChatMessages.vue';
import ChatInput from '@/components/support-chat/ChatInput.vue';
import ChatEmptyState from '@/components/support-chat/ChatEmptyState.vue';

const {
  navigation,
  bottomNavigation,
  loadingConversations,
  searchQuery,
  searchResults,
  searching,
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
  startNewChat,
  clearSelection,
  sendMessage,
  sendAttachment,
  handleTyping,
  initListeners,
  initiateCall
} = useStaffSupportChat();

const chatMessagesRef = ref(null);

// Sync messagesContainer reference to subcomponent DOM ref
watch(chatMessagesRef, (newRef) => {
  if (newRef) {
    messagesContainer.value = newRef.messagesContainer;
  }
});

// On mobile, select conversation → switch to chat panel
const handleSelectConversation = (conv) => {
  selectConversation(conv);
};

let cleanupSocket = null;

onMounted(() => {
  cleanupSocket = initListeners();
});

onUnmounted(() => {
  if (cleanupSocket) cleanupSocket();
});
</script>
