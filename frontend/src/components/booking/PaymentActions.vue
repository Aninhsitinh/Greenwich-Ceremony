<template>
  <div>
    <!-- Pay Now Button -->
    <div v-if="totalAmount > 0 && !paymentCompleted && !paymentPending" class="glass-card border-transparent p-6 sticky top-24 relative overflow-hidden bg-white dark:bg-black shadow-lg">
      <div class="absolute inset-0 mesh-gradient opacity-10 -z-10"></div>
      <h3 class="font-extrabold text-black dark:text-white mb-4 font-display">{{ $t('student.payment_view.complete_payment') }}</h3>
      <p class="text-sm text-gray-500 mb-6 font-medium">{{ $t('student.payment_view.pay_desc') }}</p>
      
      <button 
        @click="$emit('pay')"
        class="btn btn-primary w-full shadow-2xl"
      >
        <span>{{ $t('student.payment_view.pay_btn') }} {{ formatCurrency(totalAmount) }}</span>
        <span class="material-symbols-outlined">arrow_forward</span>
      </button>
    </div>

    <!-- Pending Staff Review State -->
    <div v-else-if="paymentPending" class="bg-white dark:bg-black rounded-2xl border-2 border-amber-200 dark:border-amber-800/40 p-8 text-center sticky top-24 animate-fade-in shadow-xl">
      <div class="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
        <span class="material-symbols-outlined text-3xl">hourglass_top</span>
      </div>
      
      <h2 class="text-xl font-bold text-black dark:text-white mb-2">
        {{ $t('student.payment_view.awaiting_verification') }}
      </h2>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {{ $t('student.payment_view.awaiting_desc') }}
      </p>

      <div class="bg-amber-50 dark:bg-amber-900/10 rounded-xl p-4 mb-6 text-sm border border-amber-100 dark:border-amber-800">
        <div class="flex justify-between py-2 border-b border-amber-50 dark:border-amber-800/30">
          <span class="text-gray-500">{{ $t('student.payment_view.transaction_id') }}</span>
          <span class="font-mono font-bold text-black dark:text-white">{{ transactionId }}</span>
        </div>
        <div class="flex justify-between py-2">
          <span class="text-gray-500">{{ $t('student.payment_view.status_label') }}</span>
          <span class="font-bold text-amber-600 dark:text-amber-400">{{ $t('student.payment_view.pending_review') }}</span>
        </div>
      </div>

      <!-- Receipt Viewer -->
      <div v-if="receiptUrl" class="mb-6">
        <p class="text-xs font-bold text-gray-500 uppercase mb-2 text-left">{{ $t('student.payment_view.your_receipt') }}</p>
        <div class="relative group cursor-pointer overflow-hidden rounded-xl border border-gray-100 dark:border-white/10 aspect-video bg-gray-50 dark:bg-white/5 flex items-center justify-center" @click="showLocalLightbox = true">
          <img :src="getFileUrl(receiptUrl)" alt="Receipt" class="object-cover w-full h-full opacity-90 group-hover:scale-105 transition-transform duration-300" />
          <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span class="material-symbols-outlined text-white text-3xl">zoom_in</span>
          </div>
        </div>
      </div>

      <button @click="$router.push('/student/dashboard')" class="w-full py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold hover:bg-gray-900 dark:hover:bg-gray-100 transition-all shadow-lg">
        {{ $t('student.payment_view.return_dashboard') }}
      </button>
    </div>

    <!-- Approved Payment State -->
    <div v-else-if="paymentCompleted" class="bg-white dark:bg-black rounded-2xl border-2 border-emerald-200 dark:border-emerald-800/40 p-8 text-center sticky top-24 animate-fade-in shadow-xl">
      <div class="w-16 h-16 rounded-full bg-green-50 dark:bg-emerald-900/20 text-green-600 dark:text-green-400 flex items-center justify-center mx-auto mb-4">
        <span class="material-symbols-outlined text-3xl">check</span>
      </div>
      
      <h2 class="text-2xl font-bold text-black dark:text-white mb-2">
        {{ $t('student.payment_view.payment_approved') }}
      </h2>
      <p class="text-gray-500 dark:text-gray-400 mb-6">
        {{ $t('student.payment_view.booking_confirmed') }}
      </p>

      <div class="bg-gray-50 dark:bg-white/5 rounded-xl p-4 mb-6 text-sm">
        <div class="flex justify-between py-2 border-b border-gray-100 dark:border-white/10">
          <span class="text-gray-500">{{ $t('student.payment_view.transaction_id') }}</span>
          <span class="font-mono font-bold text-black dark:text-white">{{ transactionId }}</span>
        </div>
        <div class="flex justify-between py-2">
          <span class="text-gray-500">{{ $t('student.payment_view.amount_paid') }}</span>
          <span class="font-bold text-black dark:text-white">{{ formatCurrency(paidAmount || totalAmount) }}</span>
        </div>
      </div>

      <!-- Receipt Viewer -->
      <div v-if="receiptUrl" class="mb-6">
        <p class="text-xs font-bold text-gray-500 uppercase mb-2 text-left">{{ $t('student.payment_view.your_receipt') }}</p>
        <div class="relative group cursor-pointer overflow-hidden rounded-xl border border-gray-100 dark:border-white/10 aspect-video bg-gray-50 dark:bg-white/5 flex items-center justify-center" @click="showLocalLightbox = true">
          <img :src="getFileUrl(receiptUrl)" alt="Receipt" class="object-cover w-full h-full opacity-90 group-hover:scale-105 transition-transform duration-300" />
          <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span class="material-symbols-outlined text-white text-3xl">zoom_in</span>
          </div>
        </div>
      </div>

      <button @click="$router.push('/student/dashboard')" class="w-full py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold hover:bg-gray-900 dark:hover:bg-gray-100 transition-all shadow-lg">
        {{ $t('student.payment_view.return_dashboard') }}
      </button>
    </div>

    <!-- Receipt Lightbox (Local) -->
    <div v-if="showLocalLightbox" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" @click.self="showLocalLightbox = false">
      <button @click="showLocalLightbox = false" class="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors">
        <span class="material-symbols-outlined">close</span>
      </button>
      <img :src="getFileUrl(receiptUrl)" alt="Receipt Full Size" class="max-w-full max-h-[90vh] object-contain rounded-lg" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  totalAmount: {
    type: Number,
    required: true
  },
  paymentCompleted: {
    type: Boolean,
    required: true
  },
  paymentPending: {
    type: Boolean,
    required: true
  },
  transactionId: {
    type: String,
    required: true
  },
  paidAmount: {
    type: Number,
    required: true
  },
  receiptUrl: {
    type: String,
    default: ''
  },
  formatCurrency: {
    type: Function,
    required: true
  },
  getFileUrl: {
    type: Function,
    required: true
  }
});

defineEmits(['pay']);

const showLocalLightbox = ref(false);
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
.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
