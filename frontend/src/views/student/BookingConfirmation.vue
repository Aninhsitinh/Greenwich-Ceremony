<template>
  <div class="min-h-screen bg-white dark:bg-black pb-10">
    <!-- Sticky Top Navigation -->
    <div class="sticky top-0 z-40 bg-white/70 dark:bg-black/70 backdrop-blur-2xl border-b border-gray-100 dark:border-white/10 px-4 md:px-6 py-3 flex items-center justify-between shadow-xl">
      <div class="absolute inset-0 mesh-gradient opacity-10 -z-10"></div>

      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 transition-colors flex items-center justify-center">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-black dark:text-white">{{ $t('student.payment_title') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-5xl mx-auto px-4 py-6 space-y-6">
      
      <!-- Journey Timeline -->
      <JourneyTimeline
        v-if="!loading"
        :isRegistered="true"
        :paymentPending="paymentPending"
        :paymentApproved="paymentCompleted"
        :hasTicket="false"
        :isCheckedIn="false"
        class="sticky top-14 z-30 shadow-sm"
      />

      <!-- Confetti Effect -->
      <ConfettiEffect ref="confettiRef" />

      <!-- Loading State -->
      <div v-if="loading" class="glass-card p-12 text-center border-transparent">
        <div class="spinner spinner-primary mx-auto mb-4"></div>
        <p class="text-gray-500 dark:text-gray-400 font-medium font-lexend">Loading details...</p>
      </div>

      <!-- Main Content -->
      <div v-else class="grid lg:grid-cols-3 gap-6">
        <!-- Order Summary -->
        <div class="lg:col-span-2 space-y-6">
          <OrderSummary
            :gownCollection="gownCollection"
            :seatBookings="seatBookings"
            :totalAmount="totalAmount"
            :getSeatTypeColor="getSeatTypeColor"
            :getSeatTypeIcon="getSeatTypeIcon"
            :formatCurrency="formatCurrency"
          />
        </div>

        <!-- Payment Actions -->
        <div class="lg:col-span-1">
          <PaymentActions
            :totalAmount="totalAmount"
            :paymentCompleted="paymentCompleted"
            :paymentPending="paymentPending"
            :transactionId="transactionId"
            :paidAmount="paidAmount"
            :receiptUrl="receiptUrl"
            :formatCurrency="formatCurrency"
            :getFileUrl="getFileUrl"
            @pay="navigateToGateway"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { getFileUrl } from '@/services/api';
import { useStudentBookingConfirmation } from '@/composables/student/useStudentBookingConfirmation';
import JourneyTimeline from '@/components/common/JourneyTimeline.vue';
import ConfettiEffect from '@/components/common/ConfettiEffect.vue';
import OrderSummary from '@/components/booking/OrderSummary.vue';
import PaymentActions from '@/components/booking/PaymentActions.vue';

const {
  loading,
  gownCollection,
  seatBookings,
  paymentCompleted,
  paymentPending,
  transactionId,
  paidAmount,
  receiptUrl,
  confettiRef,
  totalAmount,
  formatCurrency,
  navigateToGateway,
  getSeatTypeColor,
  getSeatTypeIcon,
  initListeners
} = useStudentBookingConfirmation();

let cleanup = null;

onMounted(async () => {
  cleanup = await initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});
</script>

<style scoped>
.mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 40%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.15) 0%, transparent 40%);
}
.dark .mesh-gradient {
  background: radial-gradient(circle at 20% 30%, rgba(99, 102, 241, 0.4) 0%, transparent 50%),
              radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.4) 0%, transparent 50%);
}
</style>
