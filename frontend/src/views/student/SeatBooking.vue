<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" :page-title="$t('student.nav_seats_short')">
    <div class="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-6">

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col items-center py-20">
        <div class="w-12 h-12 border-4 border-[#003087] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p class="text-gray-500 dark:text-gray-400 font-medium">{{ $t('student.loading_seats') }}</p>
      </div>

      <template v-else>

        <!-- ── Not Paid ── -->
        <div v-if="!isPaid" class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-5">
          <div class="flex items-start gap-3">
            <span class="material-symbols-outlined text-amber-500 text-2xl flex-shrink-0">schedule</span>
            <div>
              <p class="font-bold text-amber-800 dark:text-amber-300">{{ $t('student.awaiting_payment_title') }}</p>
              <p class="text-sm text-amber-700 dark:text-amber-400 mt-1">{{ $t('student.awaiting_payment_desc') }}</p>
            </div>
          </div>
        </div>

        <!-- ── Paid but no seats ── -->
        <div v-else-if="isPaid && myBookings.length === 0" class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-2xl p-5">
          <div class="flex items-start gap-3">
            <span class="material-symbols-outlined text-blue-500 text-2xl flex-shrink-0">event_seat</span>
            <div>
              <p class="font-bold text-blue-800 dark:text-blue-300">{{ $t('student.processing_seats_title') }}</p>
              <p class="text-sm text-blue-700 dark:text-blue-400 mt-1">{{ $t('student.processing_seats_desc') }}</p>
            </div>
          </div>
        </div>

        <!-- ══════ BOARDING PASS DESIGN ══════ -->
        <div v-if="myBookings.length > 0" class="space-y-6">

          <!-- ── BOARDING PASS TICKET ── -->
          <div class="boarding-pass relative bg-white dark:bg-gray-900 rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(0,48,135,0.15)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.5)] border border-gray-200/50 dark:border-white/10">
            
            <!-- Top band / airline header -->
            <div class="bg-gradient-to-r from-[#003087] via-[#0052CC] to-[#003087] px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between relative overflow-hidden">
              <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%221%22%20height%3D%221%22%20fill%3D%22rgba(255%2C255%2C255%2C0.03)%22%2F%3E%3C%2Fsvg%3E')]"></div>
              <div class="flex items-center gap-2 sm:gap-3 relative z-10">
                <span class="material-symbols-outlined text-white/90 text-xl sm:text-2xl">school</span>
                <div>
                  <p class="text-white font-black text-sm sm:text-base tracking-[0.15em] uppercase">Greenwich Ceremony</p>
                  <p class="text-blue-200/80 text-[9px] sm:text-[10px] font-bold tracking-[0.2em] uppercase mt-0.5">Boarding Pass · Seating Assignment</p>
                </div>
              </div>
              <div class="text-right relative z-10">
                <p class="text-[9px] sm:text-[10px] text-blue-200/60 font-bold uppercase tracking-widest">Graduand</p>
                <p class="text-white font-black text-xs sm:text-sm mt-0.5 truncate max-w-[120px] sm:max-w-none">{{ authStore.user?.fullName }}</p>
              </div>
            </div>

            <!-- Main ticket body -->
            <div class="px-4 sm:px-8 py-5 sm:py-8">
              
              <!-- Student seat — Hero section -->
              <div v-if="studentSeat" class="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8">
                <!-- Big seat number -->
                <div class="flex items-center gap-3 sm:gap-5">
                  <div class="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-orange-400 via-orange-500 to-amber-600 flex flex-col items-center justify-center shadow-[0_8px_30px_rgba(249,115,22,0.3)] relative overflow-hidden flex-shrink-0">
                    <div class="absolute inset-0 bg-white/10 rounded-2xl sm:rounded-3xl"></div>
                    <span class="text-white/70 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] relative z-10">Seat</span>
                    <span class="text-white text-2xl sm:text-4xl font-black leading-none relative z-10 mt-0.5">{{ studentSeat.seatNumber.split('-')[1] }}</span>
                    <span class="text-white/80 text-[10px] sm:text-xs font-bold relative z-10 mt-0.5">{{ studentSeat.seatNumber.split('-')[0] }}</span>
                  </div>
                  <div class="sm:hidden">
                    <p class="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.15em]">{{ $t('student.student_seat') }}</p>
                    <p class="text-2xl font-black text-gray-900 dark:text-white tracking-tight mt-0.5">{{ studentSeat.seatNumber }}</p>
                    <p class="text-[10px] text-[#003087] dark:text-blue-400 font-bold uppercase tracking-widest mt-1">{{ sectionLabel(studentSeat.seatNumber) }}</p>
                  </div>
                </div>
                
                <!-- Details grid (desktop) -->
                <div class="hidden sm:grid grid-cols-3 gap-8 flex-1">
                  <div>
                    <p class="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.15em]">{{ $t('student.student_seat') }}</p>
                    <p class="text-3xl font-black text-gray-900 dark:text-white tracking-tight mt-1">{{ studentSeat.seatNumber }}</p>
                  </div>
                  <div>
                    <p class="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.15em]">Section</p>
                    <p class="text-lg font-black text-gray-900 dark:text-white mt-1">{{ studentSeat.seatNumber.split('-')[0] }}</p>
                    <p class="text-[10px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">{{ sectionLabel(studentSeat.seatNumber) }}</p>
                  </div>
                  <div>
                    <p class="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.15em]">Zone</p>
                    <div class="flex items-center gap-2 mt-2">
                      <div class="w-2.5 h-2.5 rounded-full bg-[#003087] dark:bg-blue-500 shadow-[0_0_8px_rgba(0,48,135,0.5)] animate-pulse"></div>
                      <span class="text-xs font-black uppercase tracking-widest text-[#003087] dark:text-blue-400">{{ $t('student.student_zone') }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ── Perforated divider ── -->
            <div v-if="parentSeats.length > 0 || unassignedParents.length > 0" class="relative px-0">
              <div class="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-[#f4f7fb] dark:bg-[#030712] rounded-full"></div>
              <div class="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-8 h-8 bg-[#f4f7fb] dark:bg-[#030712] rounded-full"></div>
              <div class="border-t-2 border-dashed border-gray-200 dark:border-gray-700 mx-8"></div>
            </div>

            <!-- ── Parent seat stubs ── -->
            <div v-if="parentSeats.length > 0" class="px-4 sm:px-8 py-5 sm:py-6 space-y-4">
              <p class="text-[9px] sm:text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em] flex items-center gap-2">
                <span class="material-symbols-outlined text-sm text-purple-500">group</span>
                Companion Seats · {{ $t('student.parent_zone') }}
              </p>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div v-for="(seat, i) in parentSeats" :key="seat.id"
                  class="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-purple-50/50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800/30 hover:border-purple-300 dark:hover:border-purple-600/50 transition-all group/parent">
                  <!-- Seat badge -->
                  <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex flex-col items-center justify-center shadow-md flex-shrink-0 group-hover/parent:shadow-lg group-hover/parent:scale-105 transition-all">
                    <span class="text-white/70 text-[7px] sm:text-[8px] font-black uppercase tracking-wider">Seat</span>
                    <span class="text-white text-base sm:text-lg font-black leading-none">{{ seat.seatNumber.split('-')[1] }}</span>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-baseline gap-2 flex-wrap">
                      <p class="text-base sm:text-lg font-black text-gray-900 dark:text-white">{{ seat.seatNumber }}</p>
                      <span class="text-[8px] sm:text-[9px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest bg-purple-100 dark:bg-purple-800/30 px-1.5 py-0.5 rounded-md">P{{ i + 1 }}</span>
                    </div>
                    <p v-if="seat.guestName" class="text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-400 mt-0.5 truncate">
                      {{ seat.guestName }}
                      <span v-if="seat.guestRelation" class="text-[8px] sm:text-[9px] text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-1">{{ relationLabel(seat.guestRelation) }}</span>
                    </p>
                    <p class="text-[9px] sm:text-[10px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">{{ sectionLabel(seat.seatNumber) }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Unassigned parents -->
            <div v-if="unassignedParents.length > 0" class="px-4 sm:px-8 pb-5 sm:pb-6">
              <div class="p-3 sm:p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl sm:rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                <p class="text-[9px] sm:text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-xs">hourglass_empty</span>
                  {{ $t('student.parents_unassigned') }}
                </p>
                <div class="space-y-2">
                  <div v-for="p in unassignedParents" :key="p.name" class="flex items-center justify-between bg-white/70 dark:bg-black/20 px-3 py-2 rounded-lg border border-gray-100 dark:border-white/5">
                    <span class="text-xs font-bold text-gray-700 dark:text-gray-300">{{ p.name }}</span>
                    <span class="text-[8px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-full">{{ $t('student.will_be_assigned_soon') }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Bottom band -->
            <div class="px-4 sm:px-8 py-3 sm:py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-end">
              <p class="text-[8px] sm:text-[9px] text-gray-400 dark:text-gray-500 font-mono tracking-wider">
                {{ authStore.user?.studentId || 'GRAD-2026' }}
              </p>
            </div>
          </div>

          <!-- ══════ VENUE MAP (full width) ══════ -->
          <div class="rounded-2xl sm:rounded-[2rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-xl shadow-lg overflow-hidden">
            <!-- Map header -->
            <div class="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200/50 dark:border-white/10 flex justify-between items-center bg-white/40 dark:bg-white/5 relative">
              <div class="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent"></div>
              <h3 class="text-[10px] sm:text-xs font-black text-gray-900 dark:text-white uppercase tracking-[0.15em] sm:tracking-[0.2em] flex items-center gap-2">
                <span class="material-symbols-outlined text-[#003087] dark:text-blue-400 text-base sm:text-lg">map</span>
                {{ $t('student.seat_booking_view.venue_seat_map', 'Venue Seat Map') }}
              </h3>
              <div class="flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                <span class="w-1.5 h-1.5 rounded-full bg-[#003087] dark:bg-blue-400 animate-ping absolute"></span>
                <span class="w-1.5 h-1.5 rounded-full bg-[#003087] dark:bg-blue-400 relative"></span>
                <span class="text-[8px] sm:text-[9px] font-black text-[#003087] dark:text-blue-300 uppercase tracking-widest">Live</span>
              </div>
            </div>
            <!-- Map body -->
            <div class="p-2 sm:p-4 bg-white/30 dark:bg-black/20 overflow-x-auto">
              <VenueSeatMap 
                :sections="mapSections"
                :zoom="0.85"
                :highlightSeatNumbers="highlightSeatNumbers"
                :readonly="true"
              />
            </div>
            <!-- Legend -->
            <div class="px-4 sm:px-6 py-3 border-t border-gray-100 dark:border-gray-700/50 flex flex-wrap justify-center gap-3 sm:gap-5 bg-gray-50/50 dark:bg-gray-800/30">
              <div class="flex items-center gap-1.5">
                <div class="w-3.5 h-3.5 rounded bg-gradient-to-br from-orange-400 to-orange-600 shadow-[0_0_6px_#f97316]"></div>
                <span class="text-[9px] sm:text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('student.student_seat', 'Your Seat') }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <div class="w-3.5 h-3.5 rounded bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-[0_0_6px_#a855f7]"></div>
                <span class="text-[9px] sm:text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('student.parent_seat', 'Parent Seat') }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <div class="w-3.5 h-3.5 rounded bg-gray-300 dark:bg-gray-700 opacity-50"></div>
                <span class="text-[9px] sm:text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Occupied</span>
              </div>
              <div class="flex items-center gap-1.5">
                <div class="w-3.5 h-3.5 rounded bg-cyan-500/10 border border-cyan-500/30"></div>
                <span class="text-[9px] sm:text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Available</span>
              </div>
            </div>
          </div>

        </div>

      </template>

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import socketService from '@/services/socketService';
import VenueSeatMap from '@/components/seat/VenueSeatMap.vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const { t } = useI18n();
const authStore = useAuthStore();
const loading = ref(true);
const myBookings = ref([]);
const allOccupiedSeats = ref([]);
const isPaid = ref(false);
const registration = ref(null);
const seatMapConfig = ref(null);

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

const studentSeat = computed(() => myBookings.value.find(b => b.seatType === 'student'));
const parentSeats = computed(() => myBookings.value.filter(b => b.seatType === 'guest'));

const highlightSeatNumbers = computed(() => myBookings.value.map(b => b.seatNumber));

import { generateFullSeatMap } from '@/utils/seatLayout';

const mapSections = computed(() => {
  if (seatMapConfig.value) {
    return generateFullSeatMap(allOccupiedSeats.value, seatMapConfig.value);
  }
  return generateFullSeatMap(allOccupiedSeats.value);
});

// Parents registered but not yet assigned seats
const unassignedParents = computed(() => {
  const result = [];
  const assigned = parentSeats.value;

  const p1name = registration.value?.parentName;
  const p1rel = registration.value?.parentRelation;
  const p2name = registration.value?.parentName2;
  const p2rel = registration.value?.parentRelation2;

  if (p1name && !assigned.some(s => s.guestName === p1name)) {
    result.push({ name: p1name, relation: p1rel });
  }
  if (p2name && !assigned.some(s => s.guestName === p2name)) {
    result.push({ name: p2name, relation: p2rel });
  }
  return result;
});

const sectionLabel = (seatNumber) => {
  const section = seatNumber?.split('-')[0];
  const map = { 
    L1: `L-Outer (${t('student.parent_zone')})`, 
    L2: `L-Inner (${t('student.parent_zone')})`, 
    CL: `C-Left (${t('student.student_zone')})`, 
    CR: `C-Right (${t('student.student_zone')})`, 
    R1: `R-Inner (${t('student.parent_zone')})`, 
    R2: `R-Outer (${t('student.parent_zone')})` 
  };
  return map[section] || section;
};

const relationLabel = (rel) => {
  const map = { 
    parent: t('common.parent', 'Parent'), 
    sibling: t('common.sibling', 'Sibling'), 
    friend: t('common.friend', 'Friend'), 
    other: t('common.other', 'Other') 
  };
  return map[rel] || rel || '';
};

const fetchData = async () => {
  // Nạp cache trước từ offline_dashboard để hiển thị sơ đồ ghế ngồi lập tức
  const cachedDashboard = localStorage.getItem('offline_dashboard');
  if (cachedDashboard) {
    const cache = JSON.parse(cachedDashboard);
    if (cache.seats) {
      myBookings.value = cache.seats || [];
    }
    if (cache.allOccupiedSeats) {
      allOccupiedSeats.value = cache.allOccupiedSeats || [];
    }
    if (cache.registration) {
      registration.value = cache.registration;
    }
    if (cache.seatMapConfig) {
      seatMapConfig.value = cache.seatMapConfig;
    }
  }

  if (authStore.user) {
    isPaid.value = authStore.user.journeyPaymentCompleted || false;
  }

  // Tắt loading nếu có dữ liệu cache giúp hiển thị sơ đồ ghế ngay lập tức
  if (myBookings.value.length > 0 || registration.value) {
    loading.value = false;
  } else {
    loading.value = true;
  }

  try {
    const [bookingRes, allSeatsRes, regRes, userRes, settingsRes] = await Promise.all([
      api.get('/seats/my-bookings'),
      api.get('/seats'),
      api.get('/registrations/me').catch(e => e.response?.status === 404 ? { is404: true } : null),
      api.get('/auth/me').catch(() => null),
      api.get('/settings').catch(() => null),
    ]);

    if (bookingRes.data.success) {
      myBookings.value = bookingRes.data.data.bookings || [];
      if (cachedDashboard) {
        const cache = JSON.parse(cachedDashboard);
        cache.seats = myBookings.value;
        localStorage.setItem('offline_dashboard', JSON.stringify(cache));
      }
    }

    if (allSeatsRes?.data?.success) {
      allOccupiedSeats.value = allSeatsRes.data.data.bookedSeats || [];
      if (cachedDashboard) {
        const cache = JSON.parse(cachedDashboard);
        cache.allOccupiedSeats = allOccupiedSeats.value;
        localStorage.setItem('offline_dashboard', JSON.stringify(cache));
      }
    }

    if (userRes?.data?.success) {
      const userData = userRes.data.data.user || userRes.data.data;
      isPaid.value = userData.journeyPaymentCompleted || false;
      if (authStore.user) {
        authStore.user.journeyPaymentCompleted = isPaid.value;
      }
    }

    if (regRes?.data?.success) {
      registration.value = regRes.data.data.registration;
      if (cachedDashboard) {
        const cache = JSON.parse(cachedDashboard);
        cache.registration = registration.value;
        localStorage.setItem('offline_dashboard', JSON.stringify(cache));
      }
    } else if (regRes?.is404) {
      registration.value = null;
      if (cachedDashboard) {
        const cache = JSON.parse(cachedDashboard);
        cache.registration = null;
        localStorage.setItem('offline_dashboard', JSON.stringify(cache));
      }
    }

    if (settingsRes?.data?.success && settingsRes.data.data.seatMapConfig) {
      seatMapConfig.value = settingsRes.data.data.seatMapConfig;
      if (cachedDashboard) {
        const cache = JSON.parse(cachedDashboard);
        cache.seatMapConfig = seatMapConfig.value;
        localStorage.setItem('offline_dashboard', JSON.stringify(cache));
      }
    }
  } catch (error) {
    if (error.response?.status === 404) {
      myBookings.value = [];
      const cachedDashboard = localStorage.getItem('offline_dashboard');
      if (cachedDashboard) {
        const cache = JSON.parse(cachedDashboard);
        cache.seats = [];
        localStorage.setItem('offline_dashboard', JSON.stringify(cache));
      }
    } else {
      console.error('Error fetching seating data:', error);
    }
  } finally {
    loading.value = false;
  }
};

// Real-time event handlers
const handleSeatsAssigned = () => {
  console.log('[SeatBooking] Real-time seat update received');
  fetchData();
};

const handlePaymentUpdated = (data) => {
  if (data?.status === 'completed') {
    isPaid.value = true;
    if (authStore.user) {
      authStore.user.journeyPaymentCompleted = true;
    }
    fetchData();
  }
};

onMounted(() => {
  fetchData();

  // Listen for real-time updates
  socketService.on('seats:assigned', handleSeatsAssigned);
  socketService.on('payment:updated', handlePaymentUpdated);
});

onUnmounted(() => {
  socketService.off('seats:assigned', handleSeatsAssigned);
  socketService.off('payment:updated', handlePaymentUpdated);
});
</script>
