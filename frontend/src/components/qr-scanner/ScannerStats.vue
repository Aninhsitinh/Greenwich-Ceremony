<template>
  <div class="space-y-4">
    <!-- Stats Row -->
    <div class="pt-5 pb-3 grid grid-cols-3 gap-3">
      <div v-for="(stat, i) in stats" :key="i"
        class="bg-white/15 backdrop-blur-md rounded-2xl p-4 text-center border border-white/20 shadow-lg">
        <p class="text-3xl font-black text-white">{{ stat.value }}</p>
        <p class="text-white/60 text-xs mt-1 font-semibold">{{ stat.label }}</p>
      </div>
    </div>

    <!-- Single Mode Indicator -->
    <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-4 border border-white/20 flex items-center justify-center gap-3">
      <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
        <span class="material-symbols-outlined text-white text-xl animate-pulse">auto_awesome</span>
      </div>
      <div class="flex-1">
        <h2 class="text-white font-black text-sm uppercase tracking-wider">Smart Auto-Detect</h2>
        <p class="text-white/60 text-[10px]">Scanning for Tickets, Gowns, or Logistics...</p>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  stats: {
    type: Array,
    required: true
  }
});
</script>
