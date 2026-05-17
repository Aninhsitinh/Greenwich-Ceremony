<template>
  <div class="glass-card p-8 border-transparent text-center bg-white dark:bg-black shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div class="mb-6">
      <h3 class="text-2xl font-black text-black dark:text-white uppercase tracking-tighter">Ready for Collection</h3>
      <p class="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest">Show this to staff to collect your items</p>
    </div>
    
    <div class="inline-block p-4 bg-white dark:bg-black rounded-[2.5rem] border-4 border-emerald-500/20 shadow-2xl mb-8 relative">
       <div class="absolute inset-0 bg-white dark:bg-black rounded-[2.5rem] -z-10"></div>
      <div ref="qrContainer" class="w-64 h-64 mx-auto flex items-center justify-center overflow-hidden rounded-2xl"></div>
    </div>
    
    <!-- Deposit Warning Info -->
    <div class="mb-8 p-5 bg-indigo-50 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100 dark:border-indigo-800/30 flex items-start gap-3 text-left max-w-2xl mx-auto">
      <span class="material-symbols-outlined text-indigo-600 dark:text-indigo-400 mt-1">info</span>
      <div>
        <p class="text-sm font-black text-indigo-900 dark:text-indigo-300">Gown Rental Deposit: 500,000 VNĐ</p>
        <p class="text-[11px] text-indigo-700/80 dark:text-indigo-400/80 leading-relaxed font-medium">
          This amount is a security deposit and will be **100% refunded** to your original payment method once you return the gown to staff after the ceremony.
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-2xl mx-auto">
       <div class="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-100 dark:border-white/10">
          <p class="text-[10px] text-gray-400 font-bold uppercase mb-1">Pickup Location</p>
          <p class="text-sm font-black text-black dark:text-white leading-tight">
            {{ settings?.gownCollectionLocation || 'Campus Main Hall' }}
          </p>
       </div>
       <div class="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 flex items-center gap-3">
          <span class="material-symbols-outlined text-emerald-600">verified</span>
          <p class="text-[10px] font-black text-emerald-800 dark:text-emerald-400 uppercase leading-tight">
            All items verified for your Student ID
          </p>
       </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  settings: {
    type: Object,
    default: null
  }
});

const qrContainer = ref(null);

defineExpose({
  qrContainer
});
</script>
