<template>
  <div class="glass-card p-6 border-transparent bg-white dark:bg-black text-black dark:text-white shadow-2xl transition-all">
     <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-white/10 flex items-center justify-center border border-gray-100 dark:border-white/10">
        <span class="material-symbols-outlined text-black/70 dark:text-white/70">inventory_2</span>
      </div>
      <div>
        <h3 class="text-lg font-black uppercase tracking-tight">{{ $t('student.gown_view.logistics_status') }}</h3>
        <p class="text-[10px] text-gray-400 dark:text-white/50 font-bold uppercase tracking-widest">{{ $t('student.gown_view.realtime_tracking') }}</p>
      </div>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <div class="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-4 transition-all hover:bg-gray-100 dark:hover:bg-white/10">
        <p class="text-[10px] text-gray-400 dark:text-white/50 font-bold uppercase tracking-widest mb-1">{{ $t('student.invitation') }}</p>
        <div class="flex items-center gap-2">
          <span :class="['w-2 h-2 rounded-full', gownRequest?.invitationCollected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-gray-300 dark:bg-gray-600']"></span>
          <p class="text-sm font-black uppercase tracking-wider">{{ gownRequest?.invitationCollected ? $t('student.gown_view.collected') : $t('student.stats.pending') }}</p>
        </div>
      </div>
      <div class="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-4 transition-all hover:bg-gray-100 dark:hover:bg-white/10">
        <p class="text-[10px] text-gray-400 dark:text-white/50 font-bold uppercase tracking-widest mb-1">{{ $t('student.wristband') }}</p>
        <div class="flex items-center gap-2">
          <span :class="['w-2 h-2 rounded-full', gownRequest?.wristbandCollected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-gray-300 dark:bg-gray-600']"></span>
          <p class="text-sm font-black uppercase tracking-wider">{{ gownRequest?.wristbandCollected ? $t('student.gown_view.collected') : $t('student.stats.pending') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  gownRequest: {
    type: Object,
    default: null
  }
});
</script>
