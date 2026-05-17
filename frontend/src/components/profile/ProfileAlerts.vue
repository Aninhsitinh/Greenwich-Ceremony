<template>
  <div class="space-y-4">
    <div v-if="successMessage" class="p-4 rounded-lg bg-green-50 border border-green-200 flex items-center gap-3 animate-fade-in">
      <span class="material-symbols-outlined text-green-600">check_circle</span>
      <p class="text-green-700 font-medium">{{ successMessage }}</p>
    </div>

    <div v-if="errorMessage" class="p-4 rounded-lg bg-red-50 border border-red-200 flex items-center gap-3 animate-fade-in">
      <span class="material-symbols-outlined text-red-600">error</span>
      <p class="text-red-700 font-medium">{{ errorMessage }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  successMessage: {
    type: String,
    default: ''
  },
  errorMessage: {
    type: String,
    default: ''
  }
});
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
