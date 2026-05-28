<template>
  <div class="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center shadow-sm z-10">
    <div class="flex items-center gap-3">
      <!-- Active Staff Avatar -->
      <div class="relative">
        <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden">
          <img 
            v-if="activeStaff.avatar" 
            :src="getFileUrl(activeStaff.avatar)" 
            alt="Staff Avatar"
            class="w-full h-full object-cover"
          />
          <span v-else class="material-symbols-outlined text-xl">support_agent</span>
        </div>
        <!-- Online status dot -->
        <div 
          class="absolute bottom-0 right-0 w-3 h-3 border-2 border-white dark:border-gray-800 rounded-full"
          :class="isStaffOnline ? 'bg-green-500' : 'bg-gray-400'"
        ></div>
      </div>
      <div>
        <h3 class="font-bold text-gray-900 dark:text-white">{{ activeStaff.name }}</h3>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{ isStaffOnline ? $t('student.chat_view.online') : $t('student.chat_view.offline') }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  activeStaff: {
    type: Object,
    required: true
  },
  isStaffOnline: {
    type: Boolean,
    required: true
  },
  getFileUrl: {
    type: Function,
    required: true
  }
});
</script>
