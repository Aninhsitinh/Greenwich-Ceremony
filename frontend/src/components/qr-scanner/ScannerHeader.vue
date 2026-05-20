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
      <!-- Offline Indicator / Sync Button -->
      <button 
        v-if="offlineScansCount > 0" 
        @click="$emit('sync-offline')" 
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 hover:bg-amber-500/30 transition-all text-xs font-bold shadow-lg animate-pulse"
        title="Click to sync offline records"
      >
        <span class="material-symbols-outlined text-sm animate-spin">sync</span>
        <span>{{ offlineScansCount }} Pending</span>
      </button>
      
      <div v-else-if="syncStatus === 'offline'" class="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-bold">
        <span class="material-symbols-outlined text-sm">cloud_off</span>
        <span>Offline</span>
      </div>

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
  },
  syncStatus: {
    type: String,
    default: 'online'
  },
  offlineScansCount: {
    type: Number,
    default: 0
  }
});

defineEmits(['sync-offline']);
</script>
