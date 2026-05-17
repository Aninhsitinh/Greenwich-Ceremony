<template>
  <div class="sticky top-0 z-50 bg-black/20 backdrop-blur-2xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
    <div class="flex items-center gap-3">
      <button @click="$router.back()" class="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors">
        <span class="material-symbols-outlined">arrow_back</span>
      </button>
      <div>
        <h1 class="text-white font-black text-lg leading-none">QR Scanner</h1>
        <p class="text-white/60 text-xs mt-0.5">Staff Ticket Verification</p>
      </div>
    </div>
    <div class="flex items-center gap-2">
      <!-- Color palette indicator -->
      <div class="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-full border border-white/20">
        <div class="w-2 h-2 rounded-full animate-pulse" :style="{ background: dotColor }"></div>
        <span class="text-white/80 text-xs font-semibold">{{ paletteNames[bgIndex] }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  dotColor: {
    type: String,
    required: true
  },
  paletteNames: {
    type: Array,
    required: true
  },
  bgIndex: {
    type: Number,
    required: true
  }
});
</script>
