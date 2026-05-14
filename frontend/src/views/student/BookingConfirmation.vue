<template>
  <div class="min-h-screen bg-white dark:bg-black pb-10">
    <!-- Sticky Top Navigation -->
    <div class="sticky top-0 z-40 bg-white/70 dark:bg-black/70 backdrop-blur-2xl border-b border-gray-100 dark:border-white/10 px-4 md:px-6 py-3 flex items-center justify-between shadow-xl">
      <div class="absolute inset-0 mesh-gradient opacity-10 -z-10"></div>

      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 transition-colors flex items-center justify-center">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-black dark:text-white">{{ $t('student.payment_title') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-5xl mx-auto px-4 py-6 space-y-6">
      



    <!-- Journey Timeline -->
    <JourneyTimeline
      v-if="!loading"
      :isRegistered="true"
      :paymentPending="paymentPending"
      :paymentApproved="paymentCompleted"
      :hasTicket="false"
      :isCheckedIn="false"
      class="sticky top-14 z-30 shadow-sm"
    />

    <!-- Confetti Effect -->
    <ConfettiEffect ref="confettiRef" />

      <!-- Loading State -->
      <div v-if="loading" class="glass-card p-12 text-center border-transparent">
        <div class="spinner spinner-primary mx-auto mb-4"></div>
        <p class="text-gray-500 dark:text-gray-400 font-medium font-lexend">Loading details...</p>
      </div>

      <!-- Main Content -->
      <div v-else class="grid lg:grid-cols-3 gap-6">
        <!-- Order Summary -->
        <div class="lg:col-span-2 space-y-6">
          <div class="glass-card border-transparent overflow-hidden bg-white dark:bg-black shadow-sm">
            <div class="p-6 border-b border-gray-100 dark:border-white/10 flex items-center gap-3">
              <span class="material-symbols-outlined text-primary">receipt_long</span>
              <h2 class="text-xl font-extrabold text-black dark:text-white font-lexend">Booking Summary</h2>
            </div>

            <div class="p-6">
              <!-- Empty State -->
              <div v-if="!gownCollection && seatBookings.length === 0" class="text-center py-8">
                <div class="w-16 h-16 rounded-3xl bg-gray-50 dark:bg-white/5 flex items-center justify-center mx-auto mb-4 rotate-12">
                  <span class="material-symbols-outlined text-gray-400 text-3xl">shopping_cart_off</span>
                </div>
                <p class="text-gray-500 dark:text-gray-400 mb-6 font-medium">No items to pay for</p>
                <router-link to="/student/dashboard" class="btn btn-primary mx-auto">
                  Go to Dashboard
                </router-link>
              </div>

              <div v-else class="space-y-4">
                <!-- Gown Rental -->
                <div v-if="gownCollection" class="flex items-center justify-between p-4 rounded-lg bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30">
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 flex items-center justify-center">
                      <span class="material-symbols-outlined text-xl">checkroom</span>
                    </div>
                    <div>
                      <h3 class="font-bold text-black dark:text-white">Graduation Gown Deposit</h3>
                      <p class="text-[10px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mt-0.5">Refundable upon return</p>
                      <p class="text-xs text-gray-500 mt-1">Size: {{ gownCollection.size }} • Scheduled</p>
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
                      <h3 class="font-bold text-black dark:text-white">Guest Seat Ticket</h3>
                      <p class="text-sm text-gray-500">Seat {{ seat.seatNumber }} • {{ seat.guestName || `Guest ${index + 1}` }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Total Footer -->
            <div v-if="totalAmount > 0" class="p-6 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/10">
              <div class="flex items-center justify-between">
                <div>
                  <span class="text-lg font-bold text-black dark:text-white">Total Amount</span>
                  <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Gown Deposit only</p>
                </div>
                <span class="text-2xl font-black text-blue-600 dark:text-blue-400">
                  {{ formatCurrency(totalAmount) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Payment Actions -->
        <div class="lg:col-span-1">
          <!-- Pay Now Button -->
          <div v-if="totalAmount > 0 && !paymentCompleted && !paymentPending" class="glass-card border-transparent p-6 sticky top-24 relative overflow-hidden bg-white dark:bg-black shadow-lg">
            <div class="absolute inset-0 mesh-gradient opacity-10 -z-10"></div>
            <h3 class="font-extrabold text-black dark:text-white mb-4 font-lexend">Complete Payment</h3>
            <p class="text-sm text-gray-500 mb-6 font-medium">Scan QR code to transfer via TPBank and upload your receipt. The 500k deposit is fully refundable.</p>
            
            <button 
              @click="navigateToGateway"
              class="btn btn-primary w-full shadow-2xl"
            >
              <span>Pay {{ formatCurrency(totalAmount) }}</span>
              <span class="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>

          <!-- Pending Staff Review State -->
          <div v-else-if="paymentPending" class="bg-white dark:bg-black rounded-2xl border-2 border-amber-200 dark:border-amber-800/40 p-8 text-center sticky top-24 animate-fade-in shadow-xl">
            <div class="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
              <span class="material-symbols-outlined text-3xl">hourglass_top</span>
            </div>
            
            <h2 class="text-xl font-bold text-black dark:text-white mb-2">
              Awaiting Verification
            </h2>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Your payment receipt has been submitted. Staff will verify and approve it shortly.
            </p>

            <div class="bg-amber-50 dark:bg-amber-900/10 rounded-xl p-4 mb-6 text-sm border border-amber-100 dark:border-amber-800">
              <div class="flex justify-between py-2 border-b border-amber-50 dark:border-amber-800/30">
                <span class="text-gray-500">Transaction ID</span>
                <span class="font-mono font-bold text-black dark:text-white">{{ transactionId }}</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-gray-500">Status</span>
                <span class="font-bold text-amber-600 dark:text-amber-400">Pending Review</span>
              </div>
            </div>

            <!-- Receipt Viewer -->
            <div v-if="receiptUrl" class="mb-6">
              <p class="text-xs font-bold text-gray-500 uppercase mb-2 text-left">Your Receipt</p>
              <div class="relative group cursor-pointer overflow-hidden rounded-xl border border-gray-100 dark:border-white/10 aspect-video bg-gray-50 dark:bg-white/5 flex items-center justify-center" @click="showReceiptLightbox = true">
                <img :src="getFileUrl(receiptUrl)" alt="Receipt" class="object-cover w-full h-full opacity-90 group-hover:scale-105 transition-transform duration-300" />
                <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span class="material-symbols-outlined text-white text-3xl">zoom_in</span>
                </div>
              </div>
            </div>

            <button @click="$router.push('/student/dashboard')" class="w-full py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold hover:bg-gray-900 dark:hover:bg-gray-100 transition-all shadow-lg">
              Return to Dashboard
            </button>
          </div>

          <!-- Approved Payment State -->
          <div v-else-if="paymentCompleted" class="bg-white dark:bg-black rounded-2xl border-2 border-emerald-200 dark:border-emerald-800/40 p-8 text-center sticky top-24 animate-fade-in shadow-xl">
            <div class="w-16 h-16 rounded-full bg-green-50 dark:bg-emerald-900/20 text-green-600 dark:text-green-400 flex items-center justify-center mx-auto mb-4">
              <span class="material-symbols-outlined text-3xl">check</span>
            </div>
            
            <h2 class="text-2xl font-bold text-black dark:text-white mb-2">
              Payment Approved
            </h2>
            <p class="text-gray-500 dark:text-gray-400 mb-6">
              Your booking is confirmed.
            </p>

            <div class="bg-gray-50 dark:bg-white/5 rounded-xl p-4 mb-6 text-sm">
              <div class="flex justify-between py-2 border-b border-gray-100 dark:border-white/10">
                <span class="text-gray-500">Transaction ID</span>
                <span class="font-mono font-bold text-black dark:text-white">{{ transactionId }}</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-gray-500">Amount Paid</span>
                <span class="font-bold text-black dark:text-white">{{ formatCurrency(paidAmount || totalAmount) }}</span>
              </div>
            </div>

            <!-- Receipt Viewer -->
            <div v-if="receiptUrl" class="mb-6">
              <p class="text-xs font-bold text-gray-500 uppercase mb-2 text-left">Your Receipt</p>
              <div class="relative group cursor-pointer overflow-hidden rounded-xl border border-gray-100 dark:border-white/10 aspect-video bg-gray-50 dark:bg-white/5 flex items-center justify-center" @click="showReceiptLightbox = true">
                <img :src="getFileUrl(receiptUrl)" alt="Receipt" class="object-cover w-full h-full opacity-90 group-hover:scale-105 transition-transform duration-300" />
                <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span class="material-symbols-outlined text-white text-3xl">zoom_in</span>
                </div>
              </div>
            </div>

            <button @click="$router.push('/student/dashboard')" class="w-full py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold hover:bg-gray-900 dark:hover:bg-gray-100 transition-all shadow-lg">
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Receipt Lightbox -->
    <div v-if="showReceiptLightbox" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" @click.self="showReceiptLightbox = false">
      <button @click="showReceiptLightbox = false" class="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors">
        <span class="material-symbols-outlined">close</span>
      </button>
      <img :src="getFileUrl(receiptUrl)" alt="Receipt Full Size" class="max-w-full max-h-[90vh] object-contain rounded-lg" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import api, { getFileUrl } from '@/services/api';
import JourneyTimeline from '@/components/JourneyTimeline.vue';
import ConfettiEffect from '@/components/ConfettiEffect.vue';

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
  if (gownCollection.value) {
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

const navigateToGateway = () => {
    console.log('Navigating to gateway with amount:', totalAmount.value);
    
    if (!transactionId.value) {
        transactionId.value = (function() { let s = localStorage.getItem('current_txn_id'); if (!s) { s = 'TXN-' + (authStore.user?.studentId || Date.now().toString().slice(-8)); localStorage.setItem('current_txn_id', s); } return s; })();
    }
    
    router.push({
        name: 'StudentPaymentGateway',
        query: {
            amount: totalAmount.value,
            transactionId: transactionId.value
        }
    });
};

onMounted(async () => {
  await loadBookingData();
  
  // Check for Transaction ID from query (persistence)
  if (route.query.transactionId) {
     transactionId.value = route.query.transactionId;
  } else if (!transactionId.value) {
     // Initialize new if not present
     transactionId.value = (function() { let s = localStorage.getItem('current_txn_id'); if (!s) { s = 'TXN-' + (authStore.user?.studentId || Date.now().toString().slice(-8)); localStorage.setItem('current_txn_id', s); } return s; })();
  }

  // Check for return from Payment Gateway
  if (route.query.status === 'success' && route.query.transactionId) {
     paymentCompleted.value = true;
     localStorage.removeItem('current_txn_id');
  } else if (route.query.status === 'pending_review' && route.query.transactionId) {
     paymentPending.value = true;
     localStorage.removeItem('current_txn_id');
  }

  // Auto-polling: if payment is pending, check every 5s for staff approval
  if (paymentPending.value) {
    startPaymentPolling();
  }
});

// Polling logic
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
  }, 5000); // check every 5 seconds
};

const stopPaymentPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
};

onUnmounted(() => {
  stopPaymentPolling();
});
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
