<template>
  <div class="min-h-screen bg-white dark:bg-black pb-10">
    <!-- Sticky Top Navigation -->
    <div class="sticky top-0 z-40 bg-white dark:bg-black border-b border-gray-100 dark:border-white/10 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm">
      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-black dark:text-white transition-colors flex items-center justify-center">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-black dark:text-white tracking-tight">{{ $t('student.gown_title') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-5xl mx-auto px-4 py-6 space-y-6">
      
      <!-- 1. Selection UI (Only shown if NOT collected) -->
      <div v-if="!isCollected" class="space-y-6">
        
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
  // Since qrDisplayComponent might load dynamically, we retrieve containerEl inside a watcher or mount hook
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
