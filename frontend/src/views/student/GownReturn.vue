<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" page-title="Gown Return">
    <div class="w-full max-w-2xl mx-auto px-4 py-8 space-y-6">
      <!-- Desktop Header -->
      <div class="hidden lg:block mb-6">
        <h2 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Gown Return</h2>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Present your gown return QR code to the staff at the return counter.</p>
      </div>
      
      <!-- Status Card -->
      <div class="glass-card overflow-hidden border-transparent">
        <div :class="[
          'p-6 text-center text-white',
          isReturned ? 'bg-emerald-600' : 'bg-indigo-600'
        ]">
          <div class="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
            <span class="material-symbols-outlined text-4xl text-white">{{ isReturned ? 'check_circle' : 'assignment_return' }}</span>
          </div>
          <h2 class="text-2xl font-black mb-1 uppercase tracking-tighter">{{ isReturned ? 'Gown Returned' : 'Return Your Gown' }}</h2>
          <p class="text-white/80 text-sm font-medium">{{ isReturned ? 'Thank you for returning the gown!' : 'Please show this QR code to the staff at the return counter.' }}</p>
        </div>

        <div class="p-8 text-center bg-white dark:bg-gray-800/50">
          <!-- QR Container -->
          <div v-if="!isReturned" class="inline-block p-4 bg-white rounded-3xl border-2 border-gray-100 dark:border-gray-700 shadow-inner mb-6">
            <div ref="qrContainer" class="w-64 h-64 bg-white rounded-2xl flex items-center justify-center overflow-hidden"></div>
          </div>

          <!-- Return Details -->
          <div class="space-y-4 max-w-xs mx-auto">
            <div class="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span class="text-gray-500 text-xs font-bold uppercase tracking-widest">Student ID</span>
              <span class="text-gray-900 dark:text-white font-black">{{ user?.studentId || 'N/A' }}</span>
            </div>
            <div class="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span class="text-gray-500 text-xs font-bold uppercase tracking-widest">Gown Size</span>
              <span class="text-gray-900 dark:text-white font-black">{{ gownRequest?.size || 'N/A' }}</span>
            </div>
            <div v-if="isReturned" class="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span class="text-gray-500 text-xs font-bold uppercase tracking-widest">Return Date</span>
              <span class="text-emerald-600 font-black">{{ formatDate(gownRequest?.returnDate) }}</span>
            </div>
          </div>

          <!-- Important Note -->
          <div v-if="!isReturned" class="mt-8 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl text-left flex gap-3">
            <span class="material-symbols-outlined text-amber-600">info</span>
            <div>
              <p class="text-xs font-bold text-amber-800 dark:text-amber-400 mb-1 uppercase tracking-wide">Instructions</p>
              <ul class="text-[11px] text-amber-700 dark:text-amber-500 space-y-1 list-disc list-inside">
                <li>Return at the Gown Collection Point after the ceremony.</li>
                <li>Ensure all gown accessories are included.</li>
                <li>Once scanned, your deposit status will be updated.</li>
              </ul>
            </div>
          </div>
          
          <button v-else @click="$router.push('/student/dashboard')" class="mt-8 w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black text-sm uppercase tracking-widest hover:opacity-90 transition-opacity">
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import socketService from '@/services/socketService';
import QRCodeStyling from 'qr-code-styling';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const { t } = useI18n();
const authStore = useAuthStore();
const user = computed(() => authStore.user);
const gownRequest = ref(null);
const qrContainer = ref(null);
const loading = ref(true);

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

const isReturned = computed(() => gownRequest.value?.status === 'returned');

const fetchGownStatus = async () => {
  try {
    const res = await api.get('/gown-collection/my-collection'); // use the correct endpoint from controller
    if (res.data.success) {
      gownRequest.value = res.data.data.gownCollection;
      if (gownRequest.value && !isReturned.value) {
        setTimeout(initQr, 100);
      }
    }
  } catch (err) {
    console.error('Error fetching gown status:', err);
  } finally {
    loading.value = false;
  }
};

const initQr = () => {
  if (!qrContainer.value || isReturned.value) return;

  const qrData = JSON.stringify({
    userId: user.value.id,
    studentId: user.value.studentId,
    type: 'gown_return'
  });

  const qrCode = new QRCodeStyling({
    width: 256,
    height: 256,
    type: 'svg',
    data: qrData,
    dotsOptions: {
      color: "#000000",
      type: "rounded"
    },
    backgroundOptions: {
      color: "#ffffff",
    },
    cornersSquareOptions: {
      type: "extra-rounded",
      color: "#000000"
    },
    cornersDotOptions: {
      type: "dot",
      color: "#000000"
    }
  });

  qrContainer.value.innerHTML = '';
  qrCode.append(qrContainer.value);
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

const handleLogisticsUpdate = () => {
  console.log('[GownReturn] Real-time gown status update received');
  fetchGownStatus();
};

onMounted(() => {
  fetchGownStatus();
  socketService.on('student:logistics_updated', handleLogisticsUpdate);
});

onUnmounted(() => {
  socketService.off('student:logistics_updated', handleLogisticsUpdate);
});
</script>
