import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useToast } from 'vue-toastification';
import api from '@/services/api';

export function useStudentPaymentGateway() {
  const route = useRoute();
  const router = useRouter();
  const authStore = useAuthStore();
  const toast = useToast();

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
      toast.error('Failed to submit payment. Please try again.');
    } finally {
      isUploading.value = false;
    }
  };

  const cancelPayment = () => {
    router.go(-1);
  };

  return {
    currentStep,
    isSuccess,
    isUploading,
    isDragging,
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
  };
}
