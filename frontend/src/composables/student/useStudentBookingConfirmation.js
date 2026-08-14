import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import socketService from '@/services/socketService';

export function useStudentBookingConfirmation() {
  const router = useRouter();
  const route = useRoute();
  const authStore = useAuthStore();
  const { t } = useI18n();

  const loading = ref(true);
  const gownCollection = ref(null);
  const seatBookings = ref([]);
  const paymentCompleted = ref(false);
  const paymentPending = ref(false);
  const transactionId = ref('');
  const paidAmount = ref(0);
  const receiptUrl = ref('');
  const showReceiptLightbox = ref(false);
  const confettiRef = ref(null);

  // Navigation constants
  const navigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_dashboard') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket') },
    { path: '/student/invitations', icon: 'mail', label: t('student.nav_invitations', 'Invitations') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats') },
    { path: '/student/gown-collection', icon: 'checkroom', label: t('student.nav_gown') },
    { path: '/student/booking-confirmation', icon: 'payments', label: t('student.nav_payments') },
    { path: '/student/chat', icon: 'support_agent', label: t('student.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/student/dashboard', icon: 'dashboard', label: t('student.nav_home') },
    { path: '/student/ticket', icon: 'qr_code_2', label: t('student.nav_ticket_short') },
    { path: '/student/seat-booking', icon: 'event_seat', label: t('student.nav_seats_short') },
    { path: '/student/profile', icon: 'person', label: t('student.nav_profile') }
  ]);

  const loadBookingData = async () => {
    loading.value = true;
    try {
      try {
        const gownRes = await api.get('/gown-collection/my-collection');
        if (gownRes.data.success && gownRes.data.data.gownCollection) {
          gownCollection.value = gownRes.data.data.gownCollection;
        }
      } catch (err) {
        console.log('No gown collection found');
      }

      try {
        const seatsRes = await api.get('/seats/my-bookings');
        if (seatsRes.data.success) {
          seatBookings.value = seatsRes.data.data.bookings || [];
        }
      } catch (err) {
        console.log('No seat bookings found');
      }

      // Check for existing payments (pending or completed)
      try {
          const paymentRes = await api.get('/payments/my-payments');
          if (paymentRes.data.success && paymentRes.data.data.payments.length > 0) {
              const completedPayment = paymentRes.data.data.payments.find(p => p.status === 'completed');
              const pendingPayment = paymentRes.data.data.payments.find(p => p.status === 'pending');
              if (completedPayment) {
                  paymentCompleted.value = true;
                  paymentPending.value = false;
                  localStorage.removeItem('current_txn_id');
                  transactionId.value = completedPayment.transactionId;
                  paidAmount.value = completedPayment.amount;
                  receiptUrl.value = completedPayment.receiptUrl;
              } else if (pendingPayment) {
                  paymentPending.value = true;
                  transactionId.value = pendingPayment.transactionId;
                  paidAmount.value = pendingPayment.amount;
                  receiptUrl.value = pendingPayment.receiptUrl;
              }
          }
      } catch (err) {
          console.log('Error checking payment status');
      }
    } finally {
      loading.value = false;
    }
  };

  const getSeatPrice = (seat) => {
    return 0; // Seats are now free
  };

  const getSeatTypeColor = (seat) => {
    return 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400';
  };

  const getSeatTypeIcon = (seat) => {
    return 'event_seat';
  };

  const totalAmount = computed(() => {
    let total = 0;
    // Always require 500,000 deposit if payment is not completed
    if (!paymentCompleted.value) {
      total += 500000;
    }
    // Seats are free, so we don't add anything here
    return total;
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const generateTxnId = () => {
    let s = localStorage.getItem('current_txn_id');
    const studentId = authStore.user?.studentId || '';
    const fullName = authStore.user?.fullName || 'Unknown';
    // If no cached ID, or it doesn't contain the current student's ID/Name, regenerate it
    if (!s || s.startsWith('TXN-') || (studentId && !s.includes(studentId)) || (!studentId && !s.includes(fullName))) {
      s = `${fullName} - ${studentId || Date.now().toString().slice(-8)}`;
      localStorage.setItem('current_txn_id', s);
    }
    return s;
  };

  const navigateToGateway = () => {
      console.log('Navigating to gateway with amount:', totalAmount.value);
      
      if (!transactionId.value) {
          transactionId.value = generateTxnId();
      }
      
      router.push({
          name: 'StudentPaymentGateway',
          query: {
              amount: totalAmount.value,
              transactionId: transactionId.value
          }
      });
  };

  // Polling logic (fallback for when socket is unreliable)
  let pollingInterval = null;

  const startPaymentPolling = () => {
    if (pollingInterval) return; // avoid duplicate intervals
    pollingInterval = setInterval(async () => {
      try {
        const paymentRes = await api.get('/payments/my-payments');
        if (paymentRes.data.success) {
          const payments = paymentRes.data.data.payments;
          const completedPayment = payments.find(p => p.status === 'completed');
          const pendingPayment = payments.find(p => p.status === 'pending');
          
          if (completedPayment) {
            // Staff approved! Fire confetti + update UI
            paymentPending.value = false;
            paymentCompleted.value = true;
            transactionId.value = completedPayment.transactionId;
            paidAmount.value = completedPayment.amount;
            stopPaymentPolling();
            // 🎉 Confetti!
            setTimeout(() => confettiRef.value?.fire(), 300);
          } else if (!pendingPayment) {
            // Payment was rejected / removed
            paymentPending.value = false;
            stopPaymentPolling();
          }
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 10000); // Reduced frequency to 10s since we now have real-time socket as primary
  };

  const stopPaymentPolling = () => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      pollingInterval = null;
    }
  };

  // Real-time socket handler for instant payment updates
  const handlePaymentUpdated = async (data) => {
    console.log('[BookingConfirmation] Real-time payment:updated received:', data);
    if (data?.status === 'completed') {
      paymentPending.value = false;
      paymentCompleted.value = true;
      transactionId.value = data.transactionId || transactionId.value;
      paidAmount.value = data.amount || paidAmount.value;
      receiptUrl.value = data.receiptUrl || receiptUrl.value;
      localStorage.removeItem('current_txn_id');
      stopPaymentPolling();
      // Update auth store
      if (authStore.user) {
        authStore.user.journeyPaymentCompleted = true;
      }
      // 🎉 Confetti!
      setTimeout(() => confettiRef.value?.fire(), 300);
    } else {
      // Reload data for other status changes (rejected, etc.)
      await loadBookingData();
    }
  };

  // Real-time socket handler for seat assignment updates
  const handleSeatsAssigned = async () => {
    console.log('[BookingConfirmation] Real-time seats:assigned received');
    try {
      const seatsRes = await api.get('/seats/my-bookings');
      if (seatsRes.data.success) {
        seatBookings.value = seatsRes.data.data.bookings || [];
      }
    } catch (err) {
      console.log('Error refreshing seat data');
    }
  };

  const initListeners = async () => {
    await loadBookingData();
    
    // Check for Transaction ID from query (persistence)
    if (route.query.transactionId) {
       transactionId.value = route.query.transactionId;
    } else if (!transactionId.value) {
       // Initialize new if not present
       transactionId.value = generateTxnId();
    }

    // Check for return from Payment Gateway
    if (route.query.status === 'success' && route.query.transactionId) {
       paymentCompleted.value = true;
       localStorage.removeItem('current_txn_id');
    } else if (route.query.status === 'pending_review' && route.query.transactionId) {
       paymentPending.value = true;
       localStorage.removeItem('current_txn_id');
    }

    // Register real-time socket listeners (primary update mechanism)
    socketService.on('payment:updated', handlePaymentUpdated);
    socketService.on('seats:assigned', handleSeatsAssigned);

    // Auto-polling: if payment is pending, check as fallback in case socket misses it
    if (paymentPending.value) {
      startPaymentPolling();
    }

    return () => {
      stopPaymentPolling();
      socketService.off('payment:updated', handlePaymentUpdated);
      socketService.off('seats:assigned', handleSeatsAssigned);
    };
  };

  return {
    loading,
    gownCollection,
    seatBookings,
    paymentCompleted,
    paymentPending,
    transactionId,
    paidAmount,
    receiptUrl,
    showReceiptLightbox,
    confettiRef,
    totalAmount,
    formatCurrency,
    navigateToGateway,
    getSeatTypeColor,
    getSeatTypeIcon,
    initListeners,
    navigation,
    bottomNavigation
  };
}
