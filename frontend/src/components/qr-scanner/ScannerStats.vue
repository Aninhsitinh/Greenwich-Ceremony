<template>
  <div class="space-y-4">
    <!-- Stats Row -->
    <div class="pt-5 pb-3 grid grid-cols-3 gap-3">
      <div v-for="(stat, i) in stats" :key="i"
        class="bg-white/15 backdrop-blur-md rounded-2xl p-3 sm:p-4 text-center border border-white/20 shadow-lg">
        <p class="text-2xl sm:text-3xl font-black text-white">{{ stat.value }}</p>
        <p class="text-white/60 text-[10px] sm:text-xs mt-1 font-semibold">{{ stat.label }}</p>
      </div>
    </div>

    <!-- Horizontal Premium Workstation switcher -->
    <div class="grid grid-cols-3 gap-2 bg-white/10 backdrop-blur-xl rounded-3xl p-1.5 border border-white/20 shadow-lg">
      <!-- 1. Entry Desk -->
      <button 
        @click="router.push('/staff/entry-scanner')"
        :class="[
          'flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl transition-all duration-300 gap-1.5 border',
          currentMode === 'entry' 
            ? 'bg-gradient-to-r from-violet-600 to-indigo-600 border-white/30 text-white shadow-lg scale-105 font-bold' 
            : 'bg-white/5 border-transparent text-white/60 hover:text-white hover:bg-white/10'
        ]"
      >
        <div :class="['w-8 h-8 rounded-xl flex items-center justify-center transition-colors', currentMode === 'entry' ? 'bg-white/20' : 'bg-white/10']">
          <span class="material-symbols-outlined text-lg">door_open</span>
        </div>
        <span class="text-[9px] font-black uppercase tracking-wider leading-none">{{ $t('staff.qr_scanner_view.entry_gate') }}</span>
      </button>

      <!-- 2. Logistics Desk -->
      <button 
        @click="router.push('/staff/logistics-scanner')"
        :class="[
          'flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl transition-all duration-300 gap-1.5 border',
          currentMode === 'logistics' 
            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 border-white/30 text-white shadow-lg scale-105 font-bold' 
            : 'bg-white/5 border-transparent text-white/60 hover:text-white hover:bg-white/10'
        ]"
      >
        <div :class="['w-8 h-8 rounded-xl flex items-center justify-center transition-colors', currentMode === 'logistics' ? 'bg-white/20' : 'bg-white/10']">
          <span class="material-symbols-outlined text-lg">inventory_2</span>
        </div>
        <span class="text-[9px] font-black uppercase tracking-wider leading-none">{{ $t('staff.qr_scanner_view.collection') }}</span>
      </button>

      <!-- 3. Return Desk -->
      <button 
        @click="router.push('/staff/return-scanner')"
        :class="[
          'flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl transition-all duration-300 gap-1.5 border',
          currentMode === 'return' 
            ? 'bg-gradient-to-r from-fuchsia-500 to-pink-600 border-white/30 text-white shadow-lg scale-105 font-bold' 
            : 'bg-white/5 border-transparent text-white/60 hover:text-white hover:bg-white/10'
        ]"
      >
        <div :class="['w-8 h-8 rounded-xl flex items-center justify-center transition-colors', currentMode === 'return' ? 'bg-white/20' : 'bg-white/10']">
          <span class="material-symbols-outlined text-lg">assignment_return</span>
        </div>
        <span class="text-[9px] font-black uppercase tracking-wider leading-none">{{ $t('staff.qr_scanner_view.gown_return') }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

defineProps({
  stats: {
    type: Array,
    required: true
  },
  currentMode: {
    type: String,
    default: 'entry'
  }
});
</script>
