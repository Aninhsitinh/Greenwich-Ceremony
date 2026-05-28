<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="$emit('close')"></div>
    <div class="relative bg-white dark:bg-gray-800 rounded-3xl w-full max-w-2xl p-5 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
      <!-- Decoration -->
      <div class="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16"></div>
      
      <div class="relative z-10">
        <div class="flex justify-between items-start mb-6">
          <div>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('staff.payment_invoice', 'Payment Invoice') }}</h3>
            <p class="text-gray-500 font-medium">{{ $t('staff.student', 'Student') }}: {{ selectedRegForInvoice.user.fullName }}</p>
          </div>
          <button @click="$emit('close')" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="space-y-4">
          <div class="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-600">
            <div class="flex justify-between text-sm mb-1">
              <span class="text-gray-500">{{ $t('staff.student_id', 'Student ID') }}</span>
              <span class="font-bold font-mono">{{ selectedRegForInvoice.user.studentId }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">{{ $t('staff.major', 'Major') }}</span>
              <span class="font-bold">{{ selectedRegForInvoice.user.major || 'N/A' }}</span>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="text-xs font-black uppercase tracking-widest text-gray-400">{{ $t('staff.payment_records', 'Payment Records') }}</h4>
            <div v-if="selectedRegForInvoice.user.payments.length === 0" class="text-center py-4 text-gray-400 italic text-sm">
              {{ $t('staff.no_payment_records', 'No payment records found') }}
            </div>
            <div 
              v-for="payment in selectedRegForInvoice.user.payments" 
              :key="payment.id"
              class="p-4 rounded-2xl border-2 transition-colors"
              :class="payment.status === 'pending' 
                ? 'border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-900/10' 
                : payment.status === 'completed'
                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-900/10'
                  : 'border-dashed border-gray-200 dark:border-gray-700'"
            >
              <div class="flex justify-between items-center mb-3">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 text-[10px] font-black rounded uppercase"
                    :class="payment.status === 'pending' 
                      ? 'bg-amber-100 text-amber-700' 
                      : payment.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'"
                  >
                    {{ payment.status }}
                  </span>
                  <span class="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-black rounded uppercase">{{ payment.paymentType || $t('staff.graduation_package', 'Graduation Package') }}</span>
                </div>
                <span class="font-black text-gray-900 dark:text-white">{{ formatCurrency(payment.amount) }}</span>
              </div>
              <div class="grid grid-cols-2 gap-4 text-[11px]">
                <div>
                  <p class="text-gray-400 uppercase font-bold text-[9px]">{{ $t('staff.transaction_id', 'Transaction ID') }}</p>
                  <p class="font-mono text-gray-700 dark:text-gray-300">{{ payment.transactionId || 'N/A' }}</p>
                </div>
                <div class="text-right">
                  <p class="text-gray-400 uppercase font-bold text-[9px]">{{ $t('staff.payment_date', 'Payment Date') }}</p>
                  <p class="text-gray-700 dark:text-gray-300">{{ formatDate(payment.createdAt) }}</p>
                </div>
              </div>

              <!-- Receipt Image Section -->
              <div v-if="payment.receiptUrl" class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <p class="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">{{ $t('staff.transfer_receipt', 'Transfer Receipt') }}</p>
                <div class="relative group cursor-pointer" @click="$emit('zoom-receipt', payment.receiptUrl)">
                  <img 
                    :src="getFileUrl(payment.receiptUrl)" 
                    alt="Payment Receipt" 
                    class="w-full max-h-48 object-contain rounded-xl border border-gray-200 dark:border-gray-600 bg-white"
                  />
                  <div class="absolute inset-0 bg-black/0 group-hover:bg-black/30 rounded-xl transition-all flex items-center justify-center">
                    <span class="material-symbols-outlined text-white text-3xl opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg">zoom_in</span>
                  </div>
                </div>
              </div>

              <!-- Approve/Reject Buttons for Pending Payments -->
              <div v-if="payment.status === 'pending'" class="mt-3 pt-3 border-t border-amber-200 dark:border-amber-800 flex gap-2">
                <button 
                  @click="$emit('approve', payment)"
                  :disabled="approvingPaymentId === payment.id"
                  class="flex-1 py-2.5 bg-emerald-600 text-white text-xs font-black rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-md"
                >
                  <div v-if="approvingPaymentId === payment.id" class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span class="material-symbols-outlined text-sm" v-else>check_circle</span>
                  {{ $t('staff.approve', 'Approve') }}
                </button>
                <button 
                  @click="$emit('reject', payment)"
                  :disabled="approvingPaymentId === payment.id"
                  class="flex-1 py-2.5 bg-red-600 text-white text-xs font-black rounded-xl hover:bg-red-700 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-md"
                >
                  <span class="material-symbols-outlined text-sm">cancel</span>
                  {{ $t('staff.reject', 'Reject') }}
                </button>
              </div>
            </div>
          </div>

          <div class="pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <div>
              <p class="text-[10px] font-bold text-gray-400 uppercase">{{ $t('staff.total_reflective_deposit', 'Total Reflective Deposit') }}</p>
              <p class="text-2xl font-black text-indigo-600">{{ formatCurrency(selectedRegForInvoice.refundableAmount) }}</p>
            </div>
            <button 
              @click="$emit('close')"
              class="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-black text-sm hover:scale-105 transition-all"
            >
              {{ $t('common.done', 'Done') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  selectedRegForInvoice: {
    type: Object,
    required: true
  },
  approvingPaymentId: {
    type: String,
    default: null
  },
  formatCurrency: {
    type: Function,
    required: true
  },
  formatDate: {
    type: Function,
    required: true
  },
  getFileUrl: {
    type: Function,
    required: true
  }
});

defineEmits(['close', 'zoom-receipt', 'approve', 'reject']);
</script>
