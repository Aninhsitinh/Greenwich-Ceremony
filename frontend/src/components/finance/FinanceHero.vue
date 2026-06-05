<template>
  <div class="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-[#003087] via-[#0052CC] to-blue-600 p-6 sm:p-8 lg:p-10 shadow-2xl border border-white/10 text-white">
    <div class="absolute inset-0">
      <div class="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
      <div class="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" style="animation-delay: 1s;"></div>
    </div>
    
    <div class="relative z-10">
      <div class="flex items-center gap-3 mb-4">
        <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border-2 border-white/30">
          <span class="material-symbols-outlined text-4xl">payments</span>
        </div>
        <div>
          <p class="text-white/80 text-sm font-semibold uppercase tracking-wider">{{ $t('staff.financial_administration', 'Financial Administration') }}</p>
          <h1 class="text-2xl sm:text-4xl font-black">{{ $t('staff.deposit_refunds', 'Deposit Refunds') }}</h1>
        </div>
      </div>
      <p class="text-white/90 text-sm sm:text-lg max-w-2xl">{{ $t('staff.deposit_refunds_desc', 'Manage and confirm deposit returns for graduated students') }}</p>
    </div>
  </div>
</template>

<script setup>
// Pure presentation component
</script>
