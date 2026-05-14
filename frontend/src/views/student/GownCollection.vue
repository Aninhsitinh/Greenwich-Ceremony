<template>
  <div class="min-h-screen bg-white dark:bg-black pb-10">
    <!-- Sticky Top Navigation -->
    <div class="sticky top-0 z-40 bg-white dark:bg-black border-b border-gray-100 dark:border-white/10 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm">
      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-black dark:text-white transition-colors flex items-center justify-center">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-black dark:text-white tracking-tight">{{ $t('student.gown_title') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-5xl mx-auto px-4 py-6 space-y-6">
      
      <!-- 1. Selection UI (Only shown if NOT collected) -->
      <div v-if="!isCollected" class="space-y-6">
        
        <!-- Size Selector -->
        <div class="glass-card p-8 border-transparent relative overflow-hidden bg-white dark:bg-black shadow-2xl">
          <div class="absolute inset-0 mesh-gradient opacity-5 dark:opacity-20 -z-10"></div>
          
          <div class="flex items-center gap-4 mb-8">
            <div class="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
              <span class="material-symbols-outlined text-purple-600 dark:text-purple-400">straighten</span>
            </div>
            <div>
              <h2 class="text-xl font-black text-black dark:text-white uppercase tracking-tighter">{{ $t('student.select_size') }}</h2>
              <p class="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">{{ $t('student.size_guide') }}</p>
            </div>
          </div>

          <div class="grid grid-cols-3 md:grid-cols-6 gap-3">
            <button
              v-for="size in gownSizes"
              :key="size.value"
              @click="handleSizeSelect(size.value)"
              :disabled="isSubmitting || isSizeLocked"
              :class="[
                'p-4 rounded-2xl border-2 text-center transition-all relative overflow-hidden',
                selectedSize === size.value
                  ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black shadow-lg'
                  : 'border-gray-100 bg-white text-gray-400 hover:border-black dark:bg-black dark:border-white/10 dark:hover:border-white',
                isSizeLocked ? 'cursor-not-allowed opacity-50 grayscale' : ''
              ]"
            >
              <div v-if="isSubmitting && selectedSize === size.value" class="absolute inset-0 flex items-center justify-center bg-black/10 dark:bg-white/10">
                <div class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div class="text-xl font-black">{{ size.value }}</div>
              <div class="text-[8px] opacity-60 font-bold uppercase">{{ size.label }}</div>
            </button>
          </div>
          
          <div v-if="isSizeLocked" class="mt-4 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-800/30 flex items-center gap-2">
            <span class="material-symbols-outlined text-amber-600 text-sm">lock</span>
            <p class="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Size is locked because collection has started.</p>
          </div>
        </div>

        <!-- QR Display Section (Only shown if Size is selected) -->
        <div v-if="selectedSize" class="glass-card p-8 border-transparent text-center bg-white dark:bg-black shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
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

        <!-- Logistics Tracker (Always visible if not collected) -->
        <div class="glass-card p-6 border-transparent bg-white dark:bg-black text-black dark:text-white shadow-2xl transition-all">
           <div class="flex items-center gap-3 mb-6">
            <div class="w-10 h-10 rounded-xl bg-gray-50 dark:bg-white/10 flex items-center justify-center border border-gray-100 dark:border-white/10">
              <span class="material-symbols-outlined text-black/70 dark:text-white/70">inventory_2</span>
            </div>
            <div>
              <h3 class="text-lg font-black uppercase tracking-tight">Logistics Status</h3>
              <p class="text-[10px] text-gray-400 dark:text-white/50 font-bold uppercase tracking-widest">Real-time tracking</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-4 transition-all hover:bg-gray-100 dark:hover:bg-white/10">
              <p class="text-[10px] text-gray-400 dark:text-white/50 font-bold uppercase tracking-widest mb-1">Invitation</p>
              <div class="flex items-center gap-2">
                <span :class="['w-2 h-2 rounded-full', gownRequest?.invitationCollected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-gray-300 dark:bg-gray-600']"></span>
                <p class="text-sm font-black uppercase tracking-wider">{{ gownRequest?.invitationCollected ? 'Collected' : 'Pending' }}</p>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-4 transition-all hover:bg-gray-100 dark:hover:bg-white/10">
              <p class="text-[10px] text-gray-400 dark:text-white/50 font-bold uppercase tracking-widest mb-1">Wristband</p>
              <div class="flex items-center gap-2">
                <span :class="['w-2 h-2 rounded-full', gownRequest?.wristbandCollected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-gray-300 dark:bg-gray-600']"></span>
                <p class="text-sm font-black uppercase tracking-wider">{{ gownRequest?.wristbandCollected ? 'Collected' : 'Pending' }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Completed State -->
      <div v-else class="glass-card p-12 text-center border-transparent relative overflow-hidden bg-white dark:bg-black shadow-2xl">
         <div class="absolute inset-0 mesh-gradient opacity-10 dark:opacity-30 -z-10"></div>
         <div class="w-24 h-24 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/30">
            <span class="material-symbols-outlined text-5xl">check_circle</span>
         </div>
         <h2 class="text-3xl font-black text-black dark:text-white uppercase tracking-tighter mb-2">All Items Collected!</h2>
         <p class="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-8 font-black uppercase text-[10px] tracking-widest">You have successfully received your gown, wristband, and invitation.</p>
         <button @click="$router.push('/student/dashboard')" class="px-8 py-3 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform shadow-xl">
           Back to Dashboard
         </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import QRCodeStyling from 'qr-code-styling';

const router = useRouter();
const authStore = useAuthStore();
const { t } = useI18n();

const gownRequest = ref(null);
const selectedSize = ref(null);
const scheduledDate = ref('');
const notes = ref('');
const isSubmitting = ref(false);
const showForm = ref(false);
const hasTicket = ref(false);
const qrContainer = ref(null);

const isCollected = computed(() => {
  return gownRequest.value?.status === 'collected' && 
         gownRequest.value?.invitationCollected && 
         gownRequest.value?.wristbandCollected;
});

const isSizeLocked = computed(() => {
  if (!gownRequest.value) return false;
  // Lock if any item is collected or status is collected
  return gownRequest.value.status === 'collected' || 
         gownRequest.value.invitationCollected || 
         gownRequest.value.wristbandCollected;
});

const initQr = () => {
  if (!qrContainer.value || !gownRequest.value || isCollected.value) return;

  const qrData = JSON.stringify({
    userId: authStore.user.id,
    studentId: authStore.user.studentId,
    size: selectedSize.value, // Send selected size to backend during scan
    type: 'logistics'
  });

  const themeColor = "#10b981"; // Strictly Emerald for Collection

  const qrCode = new QRCodeStyling({
    width: 256,
    height: 256,
    data: qrData,
    dotsOptions: {
      color: themeColor,
      type: "rounded"
    },
    backgroundOptions: {
      color: "transparent",
    },
    cornersSquareOptions: {
      type: "extra-rounded",
      color: themeColor
    },
    cornersDotOptions: {
      type: "dot",
      color: themeColor
    }
  });

  qrContainer.value.innerHTML = '';
  qrCode.append(qrContainer.value);
};

// Watch for changes in gownRequest or form visibility to re-init QR
watch([gownRequest, showForm, qrContainer], () => {
  if (gownRequest.value && !showForm.value && qrContainer.value) {
    nextTick(() => {
      initQr();
    });
  }
}, { immediate: true });

const gownSizes = [
  { value: 'XS', label: '150-160cm' },
  { value: 'S', label: '160-165cm' },
  { value: 'M', label: '165-170cm' },
  { value: 'L', label: '170-175cm' },
  { value: 'XL', label: '175-180cm' },
  { value: 'XXL', label: '180cm+' }
];

// ... Navigation constants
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

const canRequestGown = computed(() => {
  return hasTicket.value;
});

const settings = ref(null);

const minDate = computed(() => {
  if (settings.value?.gownCollectionStartDate) {
    return new Date(settings.value.gownCollectionStartDate).toISOString().split('T')[0];
  }
  return new Date().toISOString().split('T')[0]; // Fallback to today
});

const maxDate = computed(() => {
  if (settings.value?.gownCollectionEndDate) {
    return new Date(settings.value.gownCollectionEndDate).toISOString().split('T')[0];
  }
  const date = new Date();
  date.setMonth(date.getMonth() + 2);
  return date.toISOString().split('T')[0]; // Fallback to 2 months from now
});

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString(t('locale') === 'vi' ? 'vi-VN' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const fetchGownRequest = async () => {
  try {
    const response = await api.get('/gown-collection/my-collection');
    if (response.data.success && response.data.data.gownCollection) {
      gownRequest.value = response.data.data.gownCollection;
      selectedSize.value = gownRequest.value.size;
      scheduledDate.value = new Date(gownRequest.value.scheduledDate).toISOString().split('T')[0];
      notes.value = gownRequest.value.notes || '';
      
      // Trigger QR generation
      if (gownRequest.value.status === 'scheduled') {
        setTimeout(initQr, 100);
      }
    }
  } catch (error) {
    console.log('No existing gown request');
  }
};

const checkTicket = async () => {
  try {
    const response = await api.get('/tickets/me');
    if (response.data.success) {
      const tickets = response.data.data.tickets || [];
      hasTicket.value = tickets.length > 0;
    }
  } catch (error) {
    console.log('No tickets found');
    hasTicket.value = false;
  }
};

const fetchSettings = async () => {
  try {
    const res = await api.get('/settings');
    if (res.data.success) {
      settings.value = res.data.data;
    }
  } catch (err) {
    console.error('Error fetching settings:', err);
  }
};

const handleSizeSelect = async (size) => {
  if (gownRequest.value?.status === 'collected') return; // Lock only if collected
  selectedSize.value = size;
  // NO AUTO-SAVE here. Defer to Staff Scan.
  nextTick(() => {
    initQr();
  });
};

const submitRequest = async () => {
  if (!selectedSize.value) {
    alert(t('student.select_size_error', 'Please select a size'));
    return;
  }

  isSubmitting.value = true;

  try {
    const requestData = {
      size: selectedSize.value,
      scheduledDate: new Date().toISOString(),
      collectionLocation: settings.value?.gownCollectionLocation || 'FPT Greenwich HCM Campus - 20 Cong Hoa , Phuong Bay Hien , Ho Chi Minh City.',
      depositAmount: 500000,
      depositPaid: false,
      notes: 'Quick collection request'
    };

    let response;
    if (gownRequest.value) {
      response = await api.put('/gown-collection', requestData);
    } else {
      response = await api.post('/gown-collection', requestData);
    }

    if (response.data.success) {
      // alert removed for smoother auto-save
      await fetchGownRequest();
      showForm.value = false;
    }
  } catch (error) {
    console.error('Error submitting request:', error);
    alert(error.response?.data?.message || t('common.error'));
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(async () => {
  await Promise.all([
    fetchSettings(),
    fetchGownRequest(),
    checkTicket()
  ]);

  // Real-time logistics sync
  if (window._ceremonySocket) {
    window._ceremonySocket.on('logistics:collected', () => {
      fetchGownRequest();
    });
  }
});
</script>
