<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-10">
    <!-- Sticky Top Navigation -->
    <div class="sticky top-0 z-40 bg-white/70 dark:bg-gray-800/70 backdrop-blur-2xl border-b border-white/20 px-4 md:px-6 py-3 flex items-center justify-between shadow-xl">
      <div class="absolute inset-0 mesh-gradient opacity-10 -z-10"></div>

      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors flex items-center justify-center">
           <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-gray-900 dark:text-white">{{ $t('student.gown_title') }}</h1>
      </div>
    </div>

    <div class="w-full max-w-5xl mx-auto px-4 py-6 space-y-6">
      


      <!-- Prerequisites Check REMOVED -->

      <!-- Existing Request View -->
      <div v-if="gownRequest && !showForm" class="space-y-6">
        <!-- Status Card -->
        <div class="glass-card p-8 border-transparent relative overflow-hidden">
          <div class="absolute inset-0 mesh-gradient opacity-5 -z-10"></div>
          <div class="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                <span class="material-symbols-outlined text-4xl text-purple-600 dark:text-purple-400">checkroom</span>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">{{ $t('student.your_gown_collection') }}</h1>
                <p class="text-gray-500 dark:text-gray-400">{{ $t('student.collection_desc') }}</p>
              </div>
            </div>
            <span :class="[
              'px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider',
              gownRequest.status === 'collected' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
              gownRequest.status === 'scheduled' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
              gownRequest.status === 'returned' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
              'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
            ]">
              {{ gownRequest.status === 'collected' ? $t('common.collected') : gownRequest.status === 'scheduled' ? $t('student.pending') : gownRequest.status }}
            </span>
          </div>

          <!-- Info Grid -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="glass-card p-6 border-transparent hover-lift">
              <p class="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">{{ $t('student.gown_size') }}</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white">{{ gownRequest.size }}</p>
            </div>

            <div class="glass-card p-6 border-transparent hover-lift">
              <p class="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">{{ $t('student.scheduled_date') }}</p>
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-gray-400">calendar_today</span>
                <p class="text-lg font-bold text-gray-900 dark:text-white">{{ formatDate(gownRequest.scheduledDate) }}</p>
              </div>
            </div>

            <div class="glass-card p-6 border-transparent hover-lift">
              <p class="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">{{ $t('student.location') }}</p>
              <div class="flex items-start gap-2">
                <span class="material-symbols-outlined text-gray-400">location_on</span>
                <p class="text-sm font-medium text-gray-900 dark:text-white">{{ settings?.gownCollectionLocation || gownRequest.collectionLocation }}</p>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div v-if="gownRequest.notes" class="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30 mb-6">
            <p class="text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wider font-semibold mb-1">{{ $t('student.your_notes') }}</p>
            <p class="text-sm text-blue-900 dark:text-blue-100">{{ gownRequest.notes }}</p>
          </div>

          <!-- Actions -->
          <div v-if="gownRequest.status === 'scheduled'">
            <button @click="showForm = true" class="px-6 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
              <span class="material-symbols-outlined">edit</span>
              {{ $t('student.update_request') }}
            </button>
          </div>
        </div>

        <!-- ── Collection QR Section ── -->
        <div v-if="gownRequest && !showForm && !isCollected" class="glass-card p-8 border-transparent text-center bg-white dark:bg-gray-800/50">
          <h3 class="text-xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tighter">Collection QR Code</h3>
          <p class="text-gray-500 dark:text-gray-400 text-xs mb-6 font-medium">Show this QR to collect your **Gown + Wristband + Invitation**</p>
          
          <div class="inline-block p-4 bg-white rounded-3xl border-2 border-gray-100 dark:border-gray-700 shadow-inner mb-6">
            <div ref="qrContainer" class="w-64 h-64 mx-auto"></div>
          </div>
          
          <div class="max-w-xs mx-auto p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-2xl flex gap-3 text-left">
            <span class="material-symbols-outlined text-emerald-600">qr_code_scanner</span>
            <p class="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 leading-tight">
              Staff will scan this to confirm you've received all logistical items.
            </p>
          </div>
        </div>

        <!-- ── NEW: Logistics Status Section ── -->
        <div v-if="gownRequest && !showForm" class="glass-card p-6 border-transparent bg-gray-900 text-white">
          <div class="flex items-center gap-3 mb-6">
            <div class="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <span class="material-symbols-outlined text-purple-400">inventory_2</span>
            </div>
            <div>
              <h3 class="text-lg font-black uppercase tracking-tight">Logistics Status</h3>
              <p class="text-[10px] text-white/50 font-bold uppercase tracking-widest">Collected Status</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <!-- Invitation Card -->
            <div class="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                <span class="material-symbols-outlined text-white/70">mail</span>
              </div>
              <div>
                <p class="text-[10px] text-white/50 font-bold uppercase tracking-widest mb-1">Invitation</p>
                <p :class="['text-sm font-black uppercase', gownRequest.registration?.invitationCollected ? 'text-emerald-400' : 'text-white/30']">
                  {{ gownRequest.registration?.invitationCollected ? 'Collected' : 'Pending' }}
                </p>
              </div>
            </div>

            <!-- Wristband Card -->
            <div class="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                <span class="material-symbols-outlined text-white/70">stadium</span>
              </div>
              <div>
                <p class="text-[10px] text-white/50 font-bold uppercase tracking-widest mb-1">Wristband</p>
                <p :class="['text-sm font-black uppercase', gownRequest.registration?.wristbandCollected ? 'text-emerald-400' : 'text-white/30']">
                  {{ gownRequest.registration?.wristbandCollected ? 'Collected' : 'Pending' }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="isCollected" class="glass-card p-8 border-transparent text-center bg-white dark:bg-gray-800/50">
          <div class="py-6">
            <span class="material-symbols-outlined text-6xl text-emerald-500 mb-4">check_circle</span>
            <h3 class="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Items Collected!</h3>
            <p class="text-gray-500 dark:text-gray-400 text-sm font-medium">You have already received your gown and wristband.</p>
          </div>
        </div>

        <!-- Collection Instructions -->
        <div class="glass-card p-6 border-transparent">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span class="material-symbols-outlined text-blue-600">info</span>
            {{ $t('student.collection_instructions') }}
          </h3>
          <ul class="space-y-3">
            <li class="flex items-start gap-3 text-gray-600 dark:text-gray-400">
              <span class="material-symbols-outlined text-green-500 text-xl">check_circle</span>
              <span>{{ $t('student.bring_id') }}</span>
            </li>
            <li class="flex items-start gap-3 text-gray-600 dark:text-gray-400">
              <span class="material-symbols-outlined text-green-500 text-xl">check_circle</span>
              <span>{{ $t('student.return_gown') }}</span>
            </li>
            <li class="flex items-start gap-3 text-gray-600 dark:text-gray-400">
              <span class="material-symbols-outlined text-green-500 text-xl">check_circle</span>
              <span>{{ $t('student.office_hours') }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Request Form -->
      <div v-else class="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8 shadow-sm">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-8">{{ $t('student.record_gown') }}</h1>

        <!-- Size Selection -->
        <div class="mb-10">
          <h2 class="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <span class="material-symbols-outlined text-gray-400">straighten</span>
            {{ $t('student.select_size') }}
          </h2>
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
            <button
              v-for="size in gownSizes"
              :key="size.value"
              @click="selectedSize = size.value"
              :class="[
                'p-4 rounded-lg border-2 text-center transition-all',
                selectedSize === size.value
                  ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900 ring-2 ring-gray-200 dark:ring-gray-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600'
              ]"
            >
              <div class="text-xl font-bold mb-1">{{ size.value }}</div>
              <div class="text-[10px] opacity-80">{{ size.label }}</div>
            </button>
          </div>
          <div class="p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg text-xs text-blue-700 dark:text-blue-300">
            <strong>{{ $t('student.size_guide').split(':')[0] }}:</strong> {{ $t('student.size_guide').split(':')[1] }}
          </div>
        </div>

        <!-- Schedule Date & Notes REMOVED for simplification -->

        <!-- Actions -->
        <div class="flex gap-4 pt-6 border-t border-gray-100 dark:border-gray-700">
          <button 
            @click="gownRequest ? (showForm = false) : $router.back()" 
            class="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {{ $t('common.cancel') }}
          </button>
          <button
            @click="submitRequest"
            :disabled="!selectedSize || !scheduledDate || isSubmitting"
            class="flex-1 px-6 py-3 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <div v-if="isSubmitting" class="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            <template v-else>
              <span class="material-symbols-outlined text-lg">send</span>
              <span>{{ $t('student.record_collection') }}</span>
            </template>
          </button>
        </div>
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
const selectedSize = ref('');
const scheduledDate = ref('');
const notes = ref('');
const isSubmitting = ref(false);
const showForm = ref(false);
const hasTicket = ref(false);
const qrContainer = ref(null);

const isCollected = computed(() => {
  return gownRequest.value?.status === 'collected' && 
         gownRequest.value?.registration?.invitationCollected && 
         gownRequest.value?.registration?.wristbandCollected;
});

const initQr = () => {
  if (!qrContainer.value || !gownRequest.value || isCollected.value) return;

  const qrData = JSON.stringify({
    userId: authStore.user.id,
    studentId: authStore.user.studentId,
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
      alert(gownRequest.value ? t('student.gown_updated_success', 'Collection details updated!') : t('student.gown_recorded_success', 'Gown collection recorded successfully!'));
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
});
</script>
