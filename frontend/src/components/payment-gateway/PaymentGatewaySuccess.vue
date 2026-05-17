<template>
  <div class="py-12 animate-fade-in text-center">
    <div class="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce-small">
       <span class="material-symbols-outlined text-5xl">check_circle</span>
    </div>
    <h3 class="text-2xl font-bold text-black dark:text-white mb-2">Payment Submitted!</h3>
    <p class="text-gray-500 dark:text-gray-400 mb-2">Your receipt has been uploaded successfully.</p>
    <p class="text-sm text-amber-600 dark:text-amber-400 font-semibold mb-8">
      <span class="material-symbols-outlined text-base align-middle mr-1">info</span>
      Staff will review and approve your payment shortly.
    </p>
    <div class="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
    <p class="text-xs text-gray-400 mt-3">Redirecting back...</p>
  </div>
</template>

<script setup>
// Success redirect state
</script>

<style scoped>
.animate-bounce-small {
  animation: bounce 1s infinite;
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
</style>
