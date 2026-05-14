<template>
  <div class="min-h-screen flex items-center justify-center bg-white dark:bg-black p-4">
    <div class="w-full max-w-5xl bg-white dark:bg-black rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-[600px] animate-fade-in border border-gray-100 dark:border-white/10">
      
      <!-- Left Side: Order Info -->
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

      <!-- Right Side: QR & Upload -->
      <div class="w-full lg:w-2/3 bg-white dark:bg-black flex flex-col relative">
         <!-- Header -->
         <div class="p-6 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
            <h2 class="text-lg font-bold text-black dark:text-white">Bank Transfer via QR Code</h2>
            <button @click="cancelPayment" class="text-sm text-gray-500 hover:text-red-500 transition-colors">Cancel</button>
         </div>

         <!-- Content -->
         <div class="flex-1 p-6 md:p-8 overflow-y-auto">

           <!-- Success State -->
           <div v-if="isSuccess" class="py-12 animate-fade-in text-center">
              <div class="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce-small">
                 <span class="material-symbols-outlined text-5xl">check_circle</span>
              </div>
              <h3 class="text-2xl font-bold text-black dark:text-white mb-2">Payment Submitted!</h3>
              <p class="text-gray-500 dark:text-gray-400 mb-2">Your receipt has been uploaded successfully.</p>
              <p class="text-sm text-amber-600 dark:text-amber-400 font-semibold mb-8">
                <span class="material-symbols-outlined text-base align-middle mr-1">info</span>
                Staff will review and approve your payment shortly.
              </p>
              <div class="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p class="text-xs text-gray-400 mt-3">Redirecting back...</p>
           </div>

           <!-- Step 1: QR Code Display -->
           <div v-else-if="currentStep === 1" class="space-y-6 animate-fade-in">
             <div class="text-center">
               <p class="text-sm text-gray-500 dark:text-gray-400 mb-2">Open your <strong>Banking App</strong> and scan this QR code</p>
               <p class="text-xs text-gray-400">Transfer content: <span class="font-mono font-bold text-purple-600 dark:text-purple-400">{{ transactionId }}</span></p>
             </div>

             <!-- QR Code -->
             <div class="mx-auto w-72 h-72 bg-white p-3 rounded-2xl border-2 border-gray-100 shadow-lg flex items-center justify-center relative">
               <img :src="qrCodeUrl" alt="TPBank QR Code" class="w-full h-full object-contain rounded-xl" @error="qrError = true" @load="qrLoading = false" />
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
               @click="currentStep = 2"
               class="w-full py-3.5 bg-gradient-to-r from-[#672481] to-[#8b35b0] hover:brightness-110 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-[0.98]"
             >
               <span>I've completed the transfer</span>
               <span class="material-symbols-outlined text-lg">arrow_forward</span>
             </button>
           </div>

           <!-- Step 2: Upload Receipt -->
           <div v-else-if="currentStep === 2" class="space-y-6 animate-fade-in">
             <div class="text-center">
               <h3 class="text-xl font-bold text-black dark:text-white mb-2">Upload Payment Receipt</h3>
               <p class="text-sm text-gray-500 dark:text-gray-400">Please upload a screenshot of your successful bank transfer for verification by staff.</p>
             </div>

             <!-- Upload Area -->
             <div 
               class="relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer group"
               :class="receiptPreview 
                 ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/10' 
                 : 'border-gray-200 dark:border-white/10 hover:border-purple-400 hover:bg-gray-50 dark:hover:bg-white/5'"
               @click="$refs.receiptInput.click()"
               @dragover.prevent="isDragging = true"
               @dragleave.prevent="isDragging = false"
               @drop.prevent="handleDrop"
             >
               <input 
                 ref="receiptInput" 
                 type="file" 
                 accept="image/*" 
                 class="hidden" 
                 @change="handleFileSelect" 
               />

               <!-- Preview -->
               <div v-if="receiptPreview" class="space-y-4">
                 <img :src="receiptPreview" alt="Receipt Preview" class="max-h-64 mx-auto rounded-xl shadow-md border border-gray-200 dark:border-white/20" />
                 <div class="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400">
                   <span class="material-symbols-outlined">check_circle</span>
                   <span class="font-bold text-sm">{{ receiptFile?.name }}</span>
                 </div>
                 <p class="text-xs text-gray-400">Click to change image</p>
               </div>

               <!-- Empty State -->
               <div v-else class="space-y-3">
                 <div class="w-16 h-16 rounded-2xl bg-gray-50 dark:bg-white/5 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                   <span class="material-symbols-outlined text-3xl text-gray-400 group-hover:text-purple-500 transition-colors">cloud_upload</span>
                 </div>
                 <p class="font-bold text-black dark:text-white">Drag & drop your receipt here</p>
                 <p class="text-sm text-gray-400">or click to browse • JPG, PNG, WebP supported</p>
               </div>
             </div>

             <!-- Action Buttons -->
             <div class="space-y-3">
               <button 
                 @click="submitPayment"
                 :disabled="!receiptFile || isUploading"
                 class="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-[0.98]"
               >
                 <div v-if="isUploading" class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                 <span class="material-symbols-outlined text-lg" v-else>send</span>
                 <span>{{ isUploading ? 'Uploading & Submitting...' : 'Submit for Review' }}</span>
               </button>

               <button 
                 @click="currentStep = 1"
                 class="w-full text-gray-400 hover:text-black dark:hover:text-white text-sm transition-colors py-2 flex items-center justify-center gap-1"
               >
                 <span class="material-symbols-outlined text-base">arrow_back</span>
                 Back to QR Code
               </button>
             </div>
           </div>

         </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import tpbankLogo from '@/assets/images/thebank_logotpbank_1588408748.jpg';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const currentStep = ref(1);
const isSuccess = ref(false);
const isUploading = ref(false);
const isDragging = ref(false);
const qrLoading = ref(true);
const qrError = ref(false);

const receiptFile = ref(null);
const receiptPreview = ref(null);

const amount = computed(() => Number(route.query.amount) || 0);
const transactionId = computed(() => route.query.transactionId || 'TXN-UNKNOWN');

// VietQR standard URL for TPBank
// Bank BIN: 970423 (TPBank)
// Account: 20209090008
const qrCodeUrl = computed(() => {
  const bankBin = '970423';
  const accountNo = '20209090008';
  const template = 'compact2';
  const amountVal = amount.value;
  const addInfo = encodeURIComponent(transactionId.value);
  const accountName = encodeURIComponent('PHAN HIEU TRUONG DH FPT TAI TPHCM');
  return `https://img.vietqr.io/image/${bankBin}-${accountNo}-${template}.png?amount=${amountVal}&addInfo=${addInfo}&accountName=${accountName}`;
});

const formatCurrency = (val) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

const handleFileSelect = (event) => {
  const file = event.target.files[0];
  if (file) {
    processFile(file);
  }
};

const handleDrop = (event) => {
  isDragging.value = false;
  const file = event.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    processFile(file);
  }
};

const processFile = (file) => {
  receiptFile.value = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    receiptPreview.value = e.target.result;
  };
  reader.readAsDataURL(file);
};

const submitPayment = async () => {
  if (!receiptFile.value) return;

  isUploading.value = true;
  try {
    // Step 1: Upload receipt image
    const formData = new FormData();
    formData.append('image', receiptFile.value);
    
    const uploadRes = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    if (!uploadRes.data.success) {
      throw new Error('Upload failed');
    }

    const receiptUrl = uploadRes.data.url;

    // Step 2: Create payment record with status "pending"
    await api.post('/payments', {
      amount: amount.value,
      paymentType: 'gown_rental',
      paymentMethod: 'qr',
      transactionId: transactionId.value,
      status: 'pending',
      receiptUrl: receiptUrl,
      notes: `Gown Rental Deposit - ${transactionId.value}`
    });

    // Step 3: Show success
    isSuccess.value = true;
    setTimeout(() => {
      router.push({
        path: '/student/booking-confirmation',
        query: {
          status: 'pending_review',
          transactionId: transactionId.value
        }
      });
    }, 2500);

  } catch (error) {
    console.error('Payment submission error:', error);
    alert('Failed to submit payment. Please try again.');
  } finally {
    isUploading.value = false;
  }
};

const cancelPayment = () => {
  router.go(-1);
};
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-bounce-small {
  animation: bounce 1s infinite;
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
</style>
