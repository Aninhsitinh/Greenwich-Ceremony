<template>
  <div v-if="data && data.isDepositRefunded" class="p-8 rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] relative overflow-hidden group transition-all duration-500">
    <div class="absolute -right-12 -bottom-12 w-48 h-48 bg-emerald-500/5 rounded-full mix-blend-multiply filter blur-3xl"></div>
    
    <div class="mb-8">
      <h2 class="text-2xl font-black text-black dark:text-white flex items-center gap-3">
        <span class="material-symbols-outlined text-emerald-500">account_balance_wallet</span>
        {{ $t('student.deposit_refund') }}
      </h2>
      <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-9">Transaction Completed</p>
    </div>
    
    <div class="p-6 rounded-3xl bg-emerald-500/5 dark:bg-emerald-500/10 border-2 border-emerald-500/20 flex items-center gap-6 relative z-10">
      <div class="w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-glow shadow-emerald-500/40">
        <span class="material-symbols-outlined text-3xl font-black italic">payments</span>
      </div>
      <div class="flex-1">
        <p class="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 mb-2">{{ $t('student.amount_refunded').toUpperCase() }}</p>
        <div class="flex items-baseline gap-2">
          <h3 class="text-3xl font-black text-black dark:text-white tracking-tighter">
            {{ formatCurrency(data.refundAmount) }}
          </h3>
          <span class="text-emerald-500/40 text-[10px] font-black italic tracking-tighter">VND</span>
        </div>
      </div>
    </div>
    <p class="text-[9px] font-bold text-gray-400 dark:text-gray-600 mt-4 text-center uppercase tracking-widest italic">
      {{ $t('student.processed_on') }} {{ formatDateShort(data.refundDate) }}
    </p>
  </div>
</template>

<script setup>
defineProps({
  data: {
    type: Object,
    required: true
  }
});

const formatCurrency = (amount) => {
  if (!amount) return '0';
  return new Intl.NumberFormat('vi-VN').format(amount);
};

const formatDateShort = (date) => {
  if (!date) return '2026';
  return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};
</script>
