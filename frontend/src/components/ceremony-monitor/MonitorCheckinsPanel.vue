<template>
  <div :class="['bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] p-6 border border-gray-200/50 dark:border-white/5 flex flex-col min-h-[300px] hover-lift transition-all duration-700 shadow-sm', isFocusMode ? 'h-0 scale-95 opacity-0 pointer-events-none overflow-hidden' : '']">
    <h3 class="text-gray-500 dark:text-gray-400 text-[10px] font-black tracking-[0.2em] uppercase mb-4 flex items-center gap-2">
      <span class="material-symbols-outlined text-[#003087] dark:text-blue-400 text-sm">qr_code_scanner</span>
      {{ $t('staff.recent_checkins', 'Recent Check-ins') }} ({{ recentCheckins.length }})
    </h3>

    <div v-if="recentCheckins.length > 0" class="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-1">
      <div v-for="(checkin, idx) in recentCheckins" :key="idx"
        class="flex items-center gap-3 p-3 rounded-2xl border border-gray-200/50 dark:border-white/5 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] bg-white/40 dark:bg-white/5"
        :class="idx === 0 ? 'border-[#003087]/50 dark:border-blue-500/50 bg-[#003087]/5 dark:bg-blue-500/10 shadow-[0_0_15px_rgba(0,48,135,0.2)]' : 'hover:bg-white/80 dark:hover:bg-white/10'">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003087] to-[#0052CC] flex items-center justify-center text-white text-sm font-black shrink-0 shadow-[0_4px_10px_rgba(0,48,135,0.3)]">
          {{ checkin.studentName?.[0] || '?' }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-gray-900 dark:text-white text-sm font-bold truncate">{{ checkin.studentName }}</p>
          <p class="text-gray-500 text-[10px] font-bold uppercase tracking-tighter truncate mt-0.5">{{ checkin.major || $t('staff.student', 'Student') }} · {{ $t('staff.seat', 'Seat') }} {{ checkin.seatNumber || 'N/A' }}</p>
        </div>
        <span class="text-gray-400 text-[10px] shrink-0 font-black italic">{{ formatTS(checkin.timestamp) }}</span>
      </div>
    </div>

    <div v-else class="flex-1 flex flex-col items-center justify-center opacity-40">
      <span class="material-symbols-outlined text-5xl text-gray-400 block mb-3">how_to_reg</span>
      <p class="text-gray-400 text-xs font-bold uppercase tracking-widest">{{ $t('staff.no_checkins_yet', 'No check-ins yet.') }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  recentCheckins: {
    type: Array,
    required: true
  },
  isFocusMode: {
    type: Boolean,
    required: true
  },
  formatTS: {
    type: Function,
    required: true
  }
});
</script>
