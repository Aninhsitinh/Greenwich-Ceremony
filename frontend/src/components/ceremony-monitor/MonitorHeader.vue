<template>
  <div 
    :class="[
      'flex items-center justify-between transition-all duration-700',
      isFocusMode ? 'h-0 overflow-hidden opacity-0 mb-0' : 'mb-6'
    ]"
  >
    <div>
      <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('staff.ceremony_monitor') }}</h2>
      <p class="text-gray-500 dark:text-gray-400 text-sm mt-0.5 italic">{{ $t('staff.monitor_desc', 'Real-time procession management with bi-directional sync') }}</p>
    </div>
    <div class="flex flex-col md:flex-row items-end md:items-center gap-3 md:gap-4">
      <button 
        @click="$emit('focus', true)" 
        class="btn glass-card border-white/10 text-xs py-1.5 px-4 flex items-center gap-2 hover:bg-white/20 press-feedback"
      >
        <span class="material-symbols-outlined text-sm text-primary">visibility_off</span>
        {{ $t('staff.focus_mode', 'Focus Mode') }}
      </button>
      <div class="flex items-center gap-2 px-4 py-2 rounded-full glass-card border-none shadow-lg"
        :class="ceremonyConnected
          ? 'neon-glow-success'
          : 'neon-glow-error'">
        <span class="w-2.5 h-2.5 rounded-full" :class="ceremonyConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'"></span>
        <span class="text-[10px] font-black tracking-widest uppercase" :class="ceremonyConnected ? 'text-green-500' : 'text-red-500'">
          {{ ceremonyConnected ? $t('staff.live_sync_active', 'Live Sync Active') : $t('staff.disconnected', 'Disconnected') }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  isFocusMode: {
    type: Boolean,
    required: true
  },
  ceremonyConnected: {
    type: Boolean,
    required: true
  }
});

defineEmits(['focus']);
</script>
