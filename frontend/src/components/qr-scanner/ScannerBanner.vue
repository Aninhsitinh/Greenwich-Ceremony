<template>
  <Transition name="result-slide">
    <div v-if="scanResult" :class="[
      'rounded-2xl p-4 border backdrop-blur-md flex items-center gap-3 shadow-xl',
      scanResult.success
        ? 'bg-emerald-500/20 border-emerald-400/40 text-white'
        : 'bg-red-500/20 border-red-400/40 text-white'
    ]">
      <div class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        :class="scanResult.success ? 'bg-emerald-400/30' : 'bg-red-400/30'">
        <span class="material-symbols-outlined text-3xl">{{ scanResult.success ? 'check_circle' : 'cancel' }}</span>
      </div>
      <div class="flex-1">
        <p class="font-black text-base">{{ scanResult.success ? $t('staff.qr_scanner_view.action_success') : $t('staff.qr_scanner_view.error') }}</p>
        <p class="text-white/80 text-sm">{{ scanResult.message }}</p>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  scanResult: {
    type: Object,
    default: null
  }
});
</script>

<style scoped>
.result-slide-enter-active { transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
.result-slide-leave-active { transition: all 0.2s ease-in; }
.result-slide-enter-from { opacity: 0; transform: translateY(-16px) scale(0.95); }
.result-slide-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
