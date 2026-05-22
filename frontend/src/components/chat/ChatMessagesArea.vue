<template>
  <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-4 relative custom-scrollbar">
      <!-- Loading State -->
      <div v-if="loadingHistory" class="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-gray-900/50 z-10 backdrop-blur-sm">
        <div class="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>

      <!-- Empty State -->
      <div v-if="messages.length === 0 && !loadingHistory" class="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
        <div class="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
           <span class="material-symbols-outlined text-4xl text-primary">forum</span>
        </div>
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">How can we help you?</h3>
        <p class="text-gray-500 dark:text-gray-400">
          Send us a message about your graduation registration, tickets, gown collection, or any other inquiry. A staff member will assist you shortly.
        </p>
      </div>

      <!-- Chat Messages -->
      <div
        v-for="message in messages"
        :key="message.id || message.id"
        :class="['flex gap-3', message.senderRole === 'student' ? 'flex-row-reverse' : 'flex-row']"
      >
        <!-- Avatar -->
        <div
          v-if="message.senderRole !== 'student'"
          class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-primary text-white font-bold text-xs overflow-hidden"
        >
          <img 
            v-if="message.sender?.profilePhoto || message.senderId?.profilePhoto || message.profilePhoto" 
            :src="getFileUrl(message.sender?.profilePhoto || message.senderId?.profilePhoto || message.profilePhoto)" 
            alt="Staff Avatar"
            class="w-full h-full object-cover"
          />
          <span v-else>S</span>
        </div>

        <!-- Message Bubble Container -->
        <div :class="['max-w-[70%]', message.senderRole === 'student' ? 'items-end' : 'items-start']">
          <!-- Staff Name Label -->
          <p v-if="message.senderRole !== 'student'" class="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-1 pl-1">
             {{ message.sender?.fullName || message.senderId?.fullName || message.sender || 'Staff Member' }}
          </p>
          <div
            :class="[
              'px-4 py-2 rounded-2xl',
              message.senderRole === 'student'
                ? 'bg-primary text-white rounded-br-none'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-bl-none shadow-sm'
            ]"
          >
            <p class="text-sm break-words whitespace-pre-wrap">{{ message.text || message.message }}</p>
          </div>
            <p class="text-xs text-gray-400 mt-1 px-2 text-right flex items-center justify-end gap-1">
              {{ formatTime(message.timestamp || message.createdAt) }}
              <!-- Read Receipt -->
              <span v-if="message.senderRole === 'student' && message.isRead" class="text-[10px] text-blue-500 font-medium ml-1 flex items-center">
                <span class="material-symbols-outlined text-[12px] leading-none">done_all</span>
              </span>
              <span v-else-if="message.senderRole === 'student'" class="text-[10px] text-gray-400 font-medium ml-1 flex items-center">
                <span class="material-symbols-outlined text-[12px] leading-none">check</span>
              </span>
            </p>
          </div>
        </div>

      <!-- Staff Typing Indicator -->
      <div v-if="staffTyping" class="flex gap-3">
         <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary mt-auto mb-1">
           <span class="material-symbols-outlined text-[16px]">support_agent</span>
         </div>
         <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm">
           <div class="flex gap-1">
             <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
             <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
             <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
           </div>
         </div>
      </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  messages: {
    type: Array,
    required: true
  },
  loadingHistory: {
    type: Boolean,
    required: true
  },
  staffTyping: {
    type: Boolean,
    required: true
  },
  formatTime: {
    type: Function,
    required: true
  },
  getFileUrl: {
    type: Function,
    required: true
  }
});

const messagesContainer = ref(null);

defineExpose({
  messagesContainer
});
</script>

<style scoped>
@keyframes bounce {
    0%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(-4px); }
}
.animate-bounce {
    animation: bounce 1.4s infinite;
}

/* Custom Scrollbar for Chat Messages */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  @apply bg-gray-300 dark:bg-gray-600 rounded-full;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  @apply bg-gray-400 dark:bg-gray-500;
}
</style>
