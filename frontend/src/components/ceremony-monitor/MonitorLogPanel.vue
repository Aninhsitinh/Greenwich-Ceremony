<template>
  <div :class="['bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] p-6 border border-gray-200/50 dark:border-white/5 flex flex-col min-h-[350px] md:min-h-[450px] shadow-sm transition-all duration-700', isFocusMode ? 'h-0 scale-95 opacity-0 pointer-events-none overflow-hidden' : '']">
    <h3 class="text-gray-500 dark:text-gray-400 text-[10px] font-black tracking-[0.2em] uppercase mb-4 flex items-center gap-2">
      <span class="material-symbols-outlined text-[#003087] dark:text-blue-400 text-sm">format_list_numbered</span>
      {{ $t('staff.mc_live_queue_log', 'MC Live Queue Log') }}
    </h3>
    <div v-if="activityLog.length > 0" class="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
      <div v-for="(log, idx) in activityLog" :key="idx"
        class="flex items-center gap-3 text-sm py-3 border-b border-gray-200/50 dark:border-white/5 last:border-0 hover:bg-white/50 dark:hover:bg-white/5 px-2 rounded-xl transition-colors group">
        <span class="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse" :class="statusDot(log.status)"></span>
        <span class="text-gray-900 dark:text-white font-bold flex-1 truncate group-hover:text-[#003087] dark:group-hover:text-blue-400 transition-colors text-xs">{{ log.studentName }}</span>
        <span class="text-gray-500 text-[10px] font-black uppercase tracking-widest shrink-0 px-3 py-1 rounded-full border border-transparent group-hover:border-white/10"
          :class="statusBadge(log.status)">{{ statusLabel(log.status) }}</span>
        <span class="text-gray-400 text-[10px] shrink-0 font-black italic">{{ formatTS(log.updatedAt) }}</span>
      </div>
    </div>
    <div v-else class="flex-1 flex flex-col items-center justify-center text-center opacity-40">
      <span class="material-symbols-outlined text-4xl text-gray-400 block mb-2">receipt_long</span>
      <p class="text-gray-400 text-xs font-bold uppercase tracking-widest">{{ $t('staff.real_time_log_waiting', 'Real-time log waiting...') }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  activityLog: {
    type: Array,
    required: true
  },
  isFocusMode: {
    type: Boolean,
    required: true
  },
  statusDot: {
    type: Function,
    required: true
  },
  statusBadge: {
    type: Function,
    required: true
  },
  statusLabel: {
    type: Function,
    required: true
  },
  formatTS: {
    type: Function,
    required: true
  }
});
</script>
