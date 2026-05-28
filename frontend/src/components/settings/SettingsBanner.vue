<template>
  <div 
    v-if="showSuccessMessage"
    class="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce z-50"
  >
    <span class="material-symbols-outlined text-2xl">check_circle</span>
    <div>
      <p class="font-bold">{{ $t('common.success_badge', 'Success') }}!</p>
      <p class="text-sm opacity-90">{{ successMessageText }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  showSuccessMessage: {
    type: Boolean,
    required: true
  },
  successMessageText: {
    type: String,
    required: true
  }
});
</script>
