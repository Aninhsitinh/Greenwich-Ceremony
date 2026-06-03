<template>
  <div class="min-h-screen flex items-center justify-center bg-white dark:bg-black p-4">
    <div class="w-full max-w-5xl bg-white dark:bg-black rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-[600px] animate-fade-in border border-gray-100 dark:border-white/10">
      
      <!-- Left Side: Order Info -->
      <PaymentGatewayLeftPanel
        :amount="amount"
        :transactionId="transactionId"
        :formatCurrency="formatCurrency"
      />

      <!-- Right Side: QR & Upload -->
      <div class="w-full lg:w-2/3 bg-white dark:bg-black flex flex-col relative">
         <!-- Header -->
         <div class="p-6 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
            <h2 class="text-lg font-bold text-black dark:text-white">{{ $t('student.payment_view.bank_transfer_qr') }}</h2>
            <button @click="cancelPayment" class="text-sm text-gray-500 hover:text-red-500 transition-colors">{{ $t('common.cancel') }}</button>
         </div>

         <!-- Content -->
         <div class="flex-1 p-6 md:p-8 overflow-y-auto">

            <!-- Success State -->
            <PaymentGatewaySuccess v-if="isSuccess" />

            <!-- Step 1: QR Code Display -->
            <PaymentGatewayQrStep
              v-else-if="currentStep === 1"
              :transactionId="transactionId"
              :qrCodeUrl="qrCodeUrl"
              :qrLoading="qrLoading"
              :qrError="qrError"
              :amount="amount"
              :tpbankLogo="tpbankLogo"
              :formatCurrency="formatCurrency"
              @qr-error="qrError = true"
              @qr-load="qrLoading = false"
              @next="currentStep = 2"
            />

            <!-- Step 2: Upload Receipt -->
            <PaymentGatewayUploadStep
              v-else-if="currentStep === 2"
              :receiptPreview="receiptPreview"
              :receiptFile="receiptFile"
              :isUploading="isUploading"
              @file-select="handleFileSelect"
              @drop-file="handleDrop"
              @submit="submitPayment"
              @back="currentStep = 1"
            />

         </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useStudentPaymentGateway } from '@/composables/student/useStudentPaymentGateway';
import PaymentGatewayLeftPanel from '@/components/payment-gateway/PaymentGatewayLeftPanel.vue';
import PaymentGatewaySuccess from '@/components/payment-gateway/PaymentGatewaySuccess.vue';
import PaymentGatewayQrStep from '@/components/payment-gateway/PaymentGatewayQrStep.vue';
import PaymentGatewayUploadStep from '@/components/payment-gateway/PaymentGatewayUploadStep.vue';
import tpbankLogo from '@/assets/images/thebank_logotpbank_1588408748.webp';

const {
  currentStep,
  isSuccess,
  isUploading,
  qrLoading,
  qrError,
  receiptFile,
  receiptPreview,
  amount,
  transactionId,
  qrCodeUrl,
  formatCurrency,
  handleFileSelect,
  handleDrop,
  submitPayment,
  cancelPayment
} = useStudentPaymentGateway();
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
