<template>
  <div class="space-y-6 animate-fade-in">
    <div class="text-center">
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-2">Open your <strong>Banking App</strong> and scan this QR code</p>
      <p class="text-xs text-gray-400">Transfer content: <span class="font-mono font-bold text-purple-600 dark:text-purple-400">{{ transactionId }}</span></p>
    </div>

    <!-- QR Code -->
    <div class="mx-auto w-72 h-72 bg-white p-3 rounded-2xl border-2 border-gray-100 shadow-lg flex items-center justify-center relative">
      <img :src="qrCodeUrl" alt="TPBank QR Code" class="w-full h-full object-contain rounded-xl" @error="$emit('qr-error')" @load="$emit('qr-load')" />
      <div v-if="qrLoading && !qrError" class="absolute inset-0 flex items-center justify-center bg-white rounded-2xl">
        <div class="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
      <div v-if="qrError" class="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 rounded-2xl text-red-500 p-4 text-center">
        <span class="material-symbols-outlined text-4xl mb-2">broken_image</span>
        <p class="text-xs font-bold">Failed to load QR code</p>
        <p class="text-[10px] text-gray-500 mt-1">Please use the account details below</p>
      </div>
    </div>

    <!-- Bank Info Card -->
    <div class="bg-gray-50 dark:bg-white/5 rounded-2xl p-5 space-y-3 border border-gray-100 dark:border-white/10 shadow-sm">
      <div class="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-white/10">
        <img :src="tpbankLogo" class="h-8 w-auto object-contain rounded" alt="TPBank" />
        <div>
          <p class="font-bold text-black dark:text-white text-sm">TPBank - Ngân hàng TMCP Tiên Phong</p>
          <p class="text-xs text-gray-500">VietQR • Napas 247</p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Account Number</p>
          <p class="font-mono font-bold text-black dark:text-white">2020 9090 008</p>
        </div>
        <div>
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Account Holder</p>
          <p class="font-bold text-black dark:text-white text-xs">PHAN HIEU TRUONG DH FPT TAI TPHCM</p>
        </div>
        <div>
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Amount</p>
          <p class="font-bold text-purple-600 dark:text-purple-400">{{ formatCurrency(amount) }}</p>
        </div>
        <div>
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Transfer Content</p>
          <p class="font-mono font-bold text-black dark:text-white">{{ transactionId }}</p>
        </div>
      </div>
    </div>

    <!-- Next Step Button -->
    <button 
      @click="$emit('next')"
      class="w-full py-3.5 bg-gradient-to-r from-[#672481] to-[#8b35b0] hover:brightness-110 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-[0.98]"
    >
      <span>I've completed the transfer</span>
      <span class="material-symbols-outlined text-lg">arrow_forward</span>
    </button>
  </div>
</template>

<script setup>
defineProps({
  transactionId: {
    type: String,
    required: true
  },
  qrCodeUrl: {
    type: String,
    required: true
  },
  qrLoading: {
    type: Boolean,
    required: true
  },
  qrError: {
    type: Boolean,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  tpbankLogo: {
    type: String,
    required: true
  },
  formatCurrency: {
    type: Function,
    required: true
  }
});

defineEmits(['qr-error', 'qr-load', 'next']);
</script>
