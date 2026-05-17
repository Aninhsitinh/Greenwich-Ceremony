<template>
  <div class="w-full lg:w-1/3 p-8 text-white flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#672481] via-[#8b35b0] to-[#4a1a6b]">
    <!-- Decorative Background -->
    <div class="absolute top-[-50px] left-[-50px] w-32 h-32 rounded-full bg-white opacity-10"></div>
    <div class="absolute bottom-[-20px] right-[-20px] w-48 h-48 rounded-full bg-white opacity-10"></div>
    
    <div class="relative z-10">
      <div class="h-10 mb-8 flex items-center gap-2">
         <span class="material-symbols-outlined text-3xl">lock</span>
         <span class="font-bold text-xl tracking-wider">SECURE PAY</span>
      </div>
      <h1 class="text-3xl font-bold mb-2">QR Payment</h1>
      <p class="opacity-90 text-sm">Scan the QR code with your banking app to complete payment.</p>
    </div>

    <div class="relative z-10 space-y-6">
      <div>
        <p class="text-xs uppercase tracking-wider opacity-75 mb-1">Total Amount</p>
        <p class="text-4xl font-black tracking-tight">{{ formatCurrency(amount) }}</p>
      </div>
      
      <div class="space-y-3 text-sm opacity-90 border-t border-white/20 pt-4">
         <div class="flex justify-between">
            <span>Order ID</span>
            <span class="font-mono">{{ transactionId }}</span>
         </div>
         <div class="flex justify-between">
            <span>Bank</span>
            <span>TPBank</span>
         </div>
         <div class="flex justify-between">
            <span>Account</span>
            <span class="font-mono">2020 9090 008</span>
         </div>
      </div>
    </div>

    <div class="relative z-10 text-xs opacity-70 mt-auto pt-8">
      <p>&copy; 2026 Greenwich Ceremony. All rights reserved.</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  amount: {
    type: Number,
    required: true
  },
  transactionId: {
    type: String,
    required: true
  },
  formatCurrency: {
    type: Function,
    required: true
  }
});
</script>
