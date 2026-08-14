<template>
  <div class="glass-card border-transparent overflow-hidden bg-white dark:bg-black shadow-sm">
    <div class="p-6 border-b border-gray-100 dark:border-white/10 flex items-center gap-3">
      <span class="material-symbols-outlined text-primary">receipt_long</span>
      <h2 class="text-xl font-extrabold text-black dark:text-white font-display">{{ $t('student.payment_view.booking_summary') }}</h2>
    </div>

    <div class="p-6">
      <!-- Empty State -->
      <div v-if="totalAmount === 0 && seatBookings.length === 0" class="text-center py-8">
        <div class="w-16 h-16 rounded-3xl bg-gray-50 dark:bg-white/5 flex items-center justify-center mx-auto mb-4 rotate-12">
          <span class="material-symbols-outlined text-gray-400 text-3xl">shopping_cart_off</span>
        </div>
        <p class="text-gray-500 dark:text-gray-400 mb-6 font-medium">{{ $t('student.payment_view.no_items') }}</p>
        <router-link to="/student/dashboard" class="btn btn-primary mx-auto">
          {{ $t('student.payment_view.go_dashboard') }}
        </router-link>
      </div>

      <div v-else class="space-y-4">
        <!-- Gown Rental -->
        <div v-if="totalAmount > 0 || gownCollection" class="flex items-center justify-between p-4 rounded-lg bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 flex items-center justify-center">
              <span class="material-symbols-outlined text-xl">checkroom</span>
            </div>
            <div>
              <h3 class="font-bold text-black dark:text-white">{{ $t('student.payment_view.graduation_gown_deposit') }}</h3>
              <p class="text-[10px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mt-0.5">{{ $t('student.payment_view.refundable_upon_return') }}</p>
              <p v-if="gownCollection" class="text-xs text-gray-500 mt-1">{{ $t('student.payment_view.size') }}: {{ gownCollection.size }} • {{ $t('student.payment_view.scheduled') }}</p>
              <p v-else class="text-xs text-orange-500 mt-1 font-bold">{{ $t('student.payment_view.deposit_required', 'Deposit required to unlock size selection') }}</p>
            </div>
          </div>
          <span class="font-bold text-black dark:text-white">500,000₫</span>
        </div>

        <!-- Seat Bookings -->
        <div v-for="(seat, index) in seatBookings" :key="seat.id" class="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 opacity-80">
          <div class="flex items-center gap-4">
            <div :class="['w-12 h-12 rounded-lg flex items-center justify-center', getSeatTypeColor(seat)]">
              <span class="material-symbols-outlined text-xl">{{ getSeatTypeIcon(seat) }}</span>
            </div>
            <div>
              <h3 class="font-bold text-black dark:text-white">{{ $t('student.payment_view.guest_seat_ticket') }}</h3>
              <p class="text-sm text-gray-500">{{ $t('student.payment_view.seat') }} {{ seat.seatNumber }} • {{ seat.guestName || `${$t('student.payment_view.guest')} ${index + 1}` }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Total Footer -->
    <div v-if="totalAmount > 0" class="p-6 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/10">
      <div class="flex items-center justify-between">
        <div>
          <span class="text-lg font-bold text-black dark:text-white">{{ $t('student.payment_view.total_amount') }}</span>
          <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{{ $t('student.payment_view.gown_deposit_only') }}</p>
        </div>
        <span class="text-2xl font-black text-blue-600 dark:text-blue-400">
          {{ formatCurrency(totalAmount) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  gownCollection: {
    type: Object,
    default: null
  },
  seatBookings: {
    type: Array,
    required: true
  },
  totalAmount: {
    type: Number,
    required: true
  },
  getSeatTypeColor: {
    type: Function,
    required: true
  },
  getSeatTypeIcon: {
    type: Function,
    required: true
  },
  formatCurrency: {
    type: Function,
    required: true
  }
});
</script>
