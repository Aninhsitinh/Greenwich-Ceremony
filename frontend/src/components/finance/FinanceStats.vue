<template>
  <div class="space-y-6">
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500">
            <span class="material-symbols-outlined">group</span>
          </div>
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.confirmed_students', 'Confirmed Students') }}</p>
            <p class="text-2xl font-black text-gray-900 dark:text-white">{{ refundDataLength }}</p>
          </div>
        </div>
      </div>
      
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
            <span class="material-symbols-outlined">check_circle</span>
          </div>
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.successfully_refunded', 'Successfully Refunded') }}</p>
            <p class="text-2xl font-black text-emerald-600">{{ refundedCount }}</p>
          </div>
        </div>
      </div>
      
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
            <span class="material-symbols-outlined">pending_actions</span>
          </div>
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.pending_refunds', 'Pending Refunds') }}</p>
            <p class="text-2xl font-black text-orange-600">{{ pendingCount }}</p>
          </div>
        </div>
      </div>
      
      <!-- Live: Pending Payment Receipts -->
      <div class="rounded-2xl p-6 shadow-lg border-2 transition-all"
        :class="pendingPaymentsCount > 0 
          ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700' 
          : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'"
      >
        <div class="flex items-center gap-4">
          <div class="relative">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center"
              :class="pendingPaymentsCount > 0 ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'"
            >
              <span class="material-symbols-outlined">receipt_long</span>
            </div>
            <!-- Live pulse dot -->
            <span v-if="pendingPaymentsCount > 0" class="absolute -top-1 -right-1 flex h-3 w-3">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
          </div>
          <div>
            <p class="text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.awaiting_review', 'Awaiting Review') }}</p>
            <p class="text-2xl font-black" :class="pendingPaymentsCount > 0 ? 'text-amber-600' : 'text-gray-900 dark:text-white'">
              {{ pendingPaymentsCount }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- New Submission Alert Banner -->
    <div v-if="newSubmissionsAlert && pendingPaymentsCount > 0"
      class="flex items-center justify-between gap-4 bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700 rounded-2xl px-6 py-4 animate-fade-in"
    >
      <div class="flex items-center gap-3">
        <span class="flex h-3 w-3">
          <span class="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-amber-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
        </span>
        <span class="material-symbols-outlined text-amber-600">notifications_active</span>
        <p class="font-bold text-amber-800 dark:text-amber-300 text-sm">
          <strong>{{ pendingPaymentsCount }}</strong> {{ $t('staff.payment_receipts_awaiting_review', 'payment receipt(s) are awaiting your review — open an invoice and check the receipt image to Approve or Reject.') }}
        </p>
      </div>
      <button @click="$emit('dismiss-alert')" class="text-amber-600 hover:text-amber-800 transition-colors flex-shrink-0">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  refundDataLength: {
    type: Number,
    required: true
  },
  refundedCount: {
    type: Number,
    required: true
  },
  pendingCount: {
    type: Number,
    required: true
  },
  pendingPaymentsCount: {
    type: Number,
    required: true
  },
  newSubmissionsAlert: {
    type: Boolean,
    required: true
  }
});

defineEmits(['dismiss-alert']);
</script>
