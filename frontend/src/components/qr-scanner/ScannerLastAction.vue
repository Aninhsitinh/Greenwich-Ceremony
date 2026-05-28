<template>
  <Transition name="slide-up">
    <div v-if="lastActionData" class="bg-white/15 backdrop-blur-xl rounded-3xl border border-white/20 shadow-xl overflow-hidden">
      <div class="px-5 py-4 border-b border-white/10 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
          <span class="material-symbols-outlined text-white text-lg">person</span>
        </div>
        <div>
          <p class="text-white font-bold text-sm">{{ $t('staff.qr_scanner_view.last_action_info') }}</p>
          <p class="text-white/50 text-xs">{{ scanMode === 'entry' ? $t('staff.qr_scanner_view.entry_verification') : (scanMode === 'logistics' ? $t('staff.qr_scanner_view.logistics_handover') : $t('staff.qr_scanner_view.quick_return')) }}</p>
        </div>
      </div>
      <div class="px-5 py-4 space-y-3">
        <div class="flex justify-between items-center">
          <span class="text-white/50 text-sm">{{ $t('staff.qr_scanner_view.student') }}</span>
          <span class="font-semibold text-white text-sm">{{ lastActionData.fullName || lastActionData.userId?.fullName || 'N/A' }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-white/50 text-sm">{{ $t('staff.qr_scanner_view.student_id_label') }}</span>
          <span class="font-semibold text-white text-sm font-mono text-xs">{{ lastActionData.studentId || lastActionData.userId?.studentId || 'N/A' }}</span>
        </div>
        <div v-if="lastActionData.major || lastActionData.userId?.major" class="flex justify-between items-center">
          <span class="text-white/50 text-sm">{{ $t('staff.qr_scanner_view.major_label') }}</span>
          <span class="font-semibold text-white text-sm">{{ lastActionData.major || lastActionData.userId?.major }}</span>
        </div>
        
        <div v-if="scanMode === 'logistics'" class="pt-2 mt-2 border-t border-white/10 space-y-1">
           <div class="flex justify-between items-center text-[10px] text-white/50">
              <span>{{ $t('staff.qr_scanner_view.wristband_invitation') }}</span>
              <span class="text-emerald-400 font-bold">{{ $t('staff.qr_scanner_view.ready_to_handover') }}</span>
           </div>
           <div class="flex justify-between items-center text-[10px] text-white/50">
              <span>{{ $t('staff.qr_scanner_view.gown') }}</span>
              <span class="text-emerald-400 font-bold">{{ $t('staff.qr_scanner_view.ready_to_handover') }}</span>
           </div>
        </div>
        
        <div v-if="scanMode === 'return'" class="pt-2 mt-2 border-t border-white/10 text-center">
           <span class="text-[10px] font-bold text-emerald-400 uppercase tracking-widest animate-pulse">{{ $t('staff.qr_scanner_view.return_success') }}</span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  lastActionData: {
    type: Object,
    default: null
  },
  scanMode: {
    type: String,
    required: true
  }
});
</script>

<style scoped>
.slide-up-enter-active { transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
.slide-up-leave-active { transition: all 0.2s ease-in; }
.slide-up-enter-from { opacity: 0; transform: translateY(20px); }
.slide-up-leave-to { opacity: 0; }
</style>
