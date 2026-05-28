<template>
  <div class="hidden md:flex w-80 border-r border-gray-200 dark:border-gray-700 flex-col bg-white dark:bg-gray-800">
    <div class="p-4 border-b border-gray-200 dark:border-gray-700">
      <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('student.chat_view.active_chats') }}</h2>
      <div class="mt-3 relative">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
        <input 
          type="text" 
          :placeholder="$t('student.chat_view.search_chat')" 
          class="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg text-sm focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
        />
      </div>
    </div>
    
    <div class="flex-1 overflow-y-auto">
      <button
        class="w-full text-left p-4 border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-primary"
      >
        <div class="flex justify-between items-start mb-1">
          <h3 class="font-semibold text-gray-900 dark:text-white truncate pr-2">{{ activeStaff.name }}</h3>
          <span class="text-xs text-gray-500 whitespace-nowrap">{{ lastMessageTime }}</span>
        </div>
        <p class="text-sm text-gray-600 dark:text-gray-400 truncate">{{ $t('student.chat_view.staff_support') }}</p>
        <div class="flex justify-between items-center mt-1">
          <p class="text-sm text-gray-500 truncate pr-2">
            <span v-if="lastMessageSender === 'student'" class="text-xs font-semibold mr-1">{{ $t('student.chat_view.you') }}:</span>
            {{ lastMessageText }}
          </p>
        </div>
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  activeStaff: {
    type: Object,
    required: true
  },
  lastMessageTime: {
    type: String,
    required: true
  },
  lastMessageSender: {
    type: String,
    required: true
  },
  lastMessageText: {
    type: String,
    required: true
  }
});
</script>
