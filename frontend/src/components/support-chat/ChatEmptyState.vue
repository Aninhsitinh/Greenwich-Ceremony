<template>
  <div class="flex-1 flex flex-col justify-center items-center p-8 text-center bg-gray-50 dark:bg-gray-900">
    <div class="w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-6">
      <span class="material-symbols-outlined text-4xl text-primary">forum</span>
    </div>
    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ $t('staff.chat_view.support_chat') }}</h3>
    <p class="text-gray-500 dark:text-gray-400 max-w-sm">
      {{ $t('staff.chat_view.empty_state_desc') }}
    </p>
  </div>
</template>

<script setup>
// Empty state component
</script>
