<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" :page-title="$t('student.gown_title')">
    <div class="w-full max-w-5xl mx-auto px-4 py-8 space-y-8 relative">
      <!-- Desktop Header -->
      <div class="hidden lg:block mb-6">
        <h2 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('student.gown_title') }}</h2>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Select your gown size, check collection status, and view details.</p>
      </div>

      <!-- 1. Selection UI (Only shown if NOT collected) -->
      <div v-if="!isCollected" class="space-y-8">
        
        <!-- Payment Blocker -->
        <div v-if="!paymentCompleted" class="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-2xl p-8 text-center space-y-4">
          <div class="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto mb-2">
            <span class="material-symbols-outlined text-3xl">payments</span>
          </div>
          <h3 class="text-xl font-bold text-gray-900 dark:text-white">{{ $t('student.gown_view.deposit_required', 'Deposit Payment Required') }}</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
            {{ $t('student.gown_view.deposit_desc', 'You must complete the gown deposit payment before you can select your gown size and generate the collection QR code.') }}
          </p>
          <router-link to="/student/booking-confirmation" class="inline-flex items-center gap-2 btn btn-primary mt-4">
            {{ $t('student.gown_view.go_to_payment', 'Go to Payment') }}
            <span class="material-symbols-outlined text-sm">arrow_forward</span>
          </router-link>
        </div>

        <template v-else>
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
            :gown-request="gownRequest"
          />

          <!-- Logistics Tracker (Always visible if not collected) -->
          <LogisticsTracker
            :gownRequest="gownRequest"
          />
        </template>
      </div>

      <!-- 2. Completed State -->
      <GownCollectedState
        v-else
      />

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useStudentGownCollection } from '@/composables/student/useStudentGownCollection';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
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
  paymentCompleted,
  isSizeLocked,
  gownSizes,
  handleSizeSelect,
  initQr,
  initListeners,
  navigation,
  bottomNavigation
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
