<template>
  <div class="w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col bg-white dark:bg-gray-800">
    <div class="p-4 border-b border-gray-200 dark:border-gray-700">
      <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('staff.chat_view.active_chats') }}</h2>
      <div class="mt-3 relative">
        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
        <input 
          type="text" 
          :value="searchQuery"
          @input="$emit('update:searchQuery', $event.target.value)"
          :placeholder="$t('staff.chat_view.search_students')" 
          class="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-transparent rounded-lg text-sm focus:bg-white dark:focus:bg-gray-600 focus:ring-2 focus:ring-primary focus:border-transparent transition-colors text-gray-900 dark:text-white"
        >
      </div>
    </div>
    
    <div class="flex-1 overflow-y-auto">
      <div v-if="loadingConversations" class="flex justify-center p-8">
        <div class="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
      
      <div v-else-if="filteredConversations.length === 0" class="p-8 text-center text-gray-500">
        <span class="material-symbols-outlined text-4xl mb-2 opacity-50">forum</span>
        <p>{{ $t('staff.chat_view.no_conversations') }}</p>
      </div>
      
      <div v-else class="space-y-1">
        <button
          v-for="conv in filteredConversations"
          :key="conv.student.id"
          @click="$emit('select', conv)"
          :class="[
            'w-full text-left p-4 border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors block',
            selectedStudent?.id === conv.student.id ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-primary' : 'border-l-4 border-l-transparent'
          ]"
        >
          <div class="flex justify-between items-start mb-1">
            <h3 class="font-semibold text-gray-900 dark:text-white truncate pr-2">{{ conv.student.fullName }}</h3>
            <span class="text-xs text-gray-500 whitespace-nowrap">{{ formatTime(conv.lastMessage.createdAt) }}</span>
          </div>
          <p class="text-sm text-gray-600 dark:text-gray-400 truncate">{{ conv.student.studentId }}</p>
          <div class="flex justify-between items-center mt-1">
            <p class="text-sm text-gray-500 truncate pr-2">
              <span v-if="conv.lastMessage.senderRole !== 'student'" class="text-xs font-semibold mr-1">{{ $t('staff.chat_view.you') }}:</span>
              {{ conv.lastMessage.message }}
            </p>
            <div v-if="!conv.lastMessage.isRead && conv.lastMessage.senderRole === 'student'" class="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0"></div>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  searchQuery: {
    type: String,
    required: true
  },
  loadingConversations: {
    type: Boolean,
    required: true
  },
  filteredConversations: {
    type: Array,
    required: true
  },
  selectedStudent: {
    type: Object,
    default: null
  },
  formatTime: {
    type: Function,
    required: true
  }
});

defineEmits(['update:searchQuery', 'select']);
</script>
