<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950 pb-10 relative overflow-hidden font-sans text-slate-800 dark:text-slate-100">
    
    <!-- Dynamic Ambient Background -->
    <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div class="absolute top-[-20%] left-[-20%] w-[850px] h-[850px] bg-indigo-600/10 rounded-full blur-[130px] animate-pulse-slow"></div>
      <div class="absolute bottom-[-20%] right-[-20%] w-[850px] h-[850px] bg-amber-550/5 rounded-full blur-[130px] animate-pulse-slow" style="animation-delay: 3s"></div>
    </div>

    <!-- Sticky Top Navigation (Frosted Glass) -->
    <div class="sticky top-0 z-45 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-white/5 px-4 md:px-6 py-3.5 flex items-center justify-between shadow-sm relative">
      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center btn-ripple">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-slate-800 dark:text-white tracking-tight">{{ $t('student.gown_title') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-5xl mx-auto px-4 py-8 space-y-8 relative z-10">
      
      <!-- 1. Selection UI (Only shown if NOT collected) -->
      <div v-if="!isCollected" class="space-y-8">
        
        <!-- Size Selector -->
        <SizeSelector
          :gownSizes="gownSizes"
          :selectedSize="selectedSize"
          :isSubmitting="isSubmitting"
          :isSizeLocked="isSizeLocked"
          @select="onSizeSelect"
        />

        <!-- QR Display Section (Only shown if Size is selected) -->
        <GownQrDisplay
          v-if="selectedSize"
          ref="qrDisplayComponent"
          :settings="settings"
        />

        <!-- Logistics Tracker (Always visible if not collected) -->
        <LogisticsTracker
          :gownRequest="gownRequest"
        />
      </div>

      <!-- 2. Completed State -->
      <GownCollectedState
        v-else
      />

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useStudentGownCollection } from '@/composables/student/useStudentGownCollection';
import SizeSelector from '@/components/gown/SizeSelector.vue';
import GownQrDisplay from '@/components/gown/GownQrDisplay.vue';
import LogisticsTracker from '@/components/gown/LogisticsTracker.vue';
import GownCollectedState from '@/components/gown/GownCollectedState.vue';

const {
  gownRequest,
  selectedSize,
  isSubmitting,
  showForm,
  settings,
  isCollected,
  isSizeLocked,
  gownSizes,
  handleSizeSelect,
  initQr,
  initListeners
} = useStudentGownCollection();

const qrDisplayComponent = ref(null);

const onSizeSelect = (size) => {
  const containerEl = qrDisplayComponent.value?.qrContainer;
  handleSizeSelect(size, containerEl);
};

let cleanup = null;

onMounted(async () => {
  watch([selectedSize, showForm, qrDisplayComponent], () => {
    const containerEl = qrDisplayComponent.value?.qrContainer;
    if (selectedSize.value && !showForm.value && containerEl) {
      nextTick(() => {
        initQr(containerEl);
      });
    }
  }, { immediate: true });

  const containerEl = qrDisplayComponent.value?.qrContainer;
  cleanup = await initListeners(containerEl);
});

onUnmounted(() => {
  if (cleanup) cleanup();
});
</script>

<style scoped>
@keyframes pulse-slow {
  0%, 100% { opacity: 0.8; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.02); }
}
.animate-pulse-slow {
  animation: pulse-slow 5s ease-in-out infinite;
}

.btn-ripple {
  position: relative;
  overflow: hidden;
}
.btn-ripple::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: width 0.3s ease-out, height 0.3s ease-out;
}
.dark .btn-ripple::after {
  background: rgba(255, 255, 255, 0.1);
}
.btn-ripple:active::after {
  width: 100px;
  height: 100px;
}
</style>
