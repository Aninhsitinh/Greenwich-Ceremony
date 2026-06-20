<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" :page-title="$t('student.nav_seats_short')">
    <div class="max-w-lg mx-auto px-4 py-6 space-y-5">
      <!-- Desktop Header -->
      <div class="hidden lg:block mb-6">
        <h2 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('student.nav_seats_short') }}</h2>
        <p class="text-sm text-[#003087] dark:text-blue-400 font-semibold tracking-wider uppercase mt-1">{{ $t('student.seats_assigned_by_staff') }}</p>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col items-center py-16">
        <div class="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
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

        <!-- ── Seat List ── -->
        <div v-if="myBookings.length > 0" class="space-y-6">

          <!-- Venue Seat Map -->
          <div class="rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden transition-all duration-500 hover:shadow-[0_12px_40px_rgb(0,0,0,0.08)] dark:hover:shadow-[0_25px_60px_rgba(0,0,0,0.4)]">
            <div class="px-6 py-5 border-b border-gray-200/50 dark:border-white/10 flex justify-between items-center bg-white/40 dark:bg-white/5 backdrop-blur-xl relative overflow-hidden">
               <!-- Subtle glow line at top -->
               <div class="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent"></div>
               <h3 class="text-sm font-black text-gray-900 dark:text-white uppercase tracking-[0.2em] flex items-center gap-2">
                 <span class="material-symbols-outlined text-[#003087] dark:text-blue-400 text-lg">map</span>
                 {{ $t('student.seat_booking_view.venue_seat_map', 'Venue Seat Map') }}
               </h3>
               <div class="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 shadow-inner">
                 <span class="w-1.5 h-1.5 rounded-full bg-[#003087] dark:bg-blue-400 animate-ping absolute"></span>
                 <span class="w-1.5 h-1.5 rounded-full bg-[#003087] dark:bg-blue-400 relative"></span>
                 <span class="text-[9px] font-black text-[#003087] dark:text-blue-300 uppercase tracking-widest">{{ $t('student.seat_booking_view.live_view') }}</span>
               </div>
            </div>
            <div class="p-2 sm:p-4 bg-white/30 dark:bg-black/20 overflow-x-auto">
              <VenueSeatMap 
                :sections="mapSections"
                :zoom="0.85"
                :highlightSeatNumbers="highlightSeatNumbers"
                :readonly="true"
              />
            </div>
          </div>

          <!-- Student Seat -->
          <div v-if="studentSeat" class="bg-white/50 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 rounded-[2rem] overflow-hidden backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-500 hover:border-blue-500/30 hover:bg-white/70 dark:hover:bg-white/[0.08] hover:-translate-y-1 group">
            <div class="bg-gradient-to-r from-[#003087] to-indigo-600 px-6 py-4 flex items-center gap-3 relative overflow-hidden">
              <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span class="material-symbols-outlined text-white text-xl animate-pulse-slow">school</span>
              <span class="text-white font-black text-sm tracking-widest uppercase">{{ $t('student.student_seat') }}</span>
            </div>
            <div class="px-6 py-5 relative">
              <div class="absolute right-0 top-0 w-32 h-32 bg-[#003087]/5 dark:bg-blue-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500"></div>
              <div class="flex items-center gap-5">
                <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-[1.25rem] bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-700/50 flex flex-col items-center justify-center shadow-inner group-hover:border-blue-400 dark:group-hover:border-blue-500 transition-colors">
                  <span class="text-xl sm:text-2xl font-black text-[#003087] dark:text-blue-300 leading-none">{{ studentSeat.seatNumber.split('-')[0] }}</span>
                  <span class="text-xs sm:text-sm font-bold text-blue-500 dark:text-blue-400 mt-1">{{ studentSeat.seatNumber.split('-')[1] }}</span>
                </div>
                <div>
                  <p class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{{ studentSeat.seatNumber }}</p>
                  <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-widest font-bold">{{ sectionLabel(studentSeat.seatNumber) }}</p>
                  <div class="flex items-center gap-2 mt-3 bg-blue-50/50 dark:bg-blue-900/10 w-fit px-3 py-1 rounded-lg border border-blue-100/50 dark:border-blue-800/30">
                    <div class="w-2 h-2 rounded-full bg-[#003087] dark:bg-blue-500 shadow-[0_0_8px_rgba(0,48,135,0.5)]"></div>
                    <span class="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#003087] dark:text-blue-400">{{ $t('student.student_zone') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Parent Seats -->
          <div v-for="(seat, i) in parentSeats" :key="seat.id"
            class="bg-white/50 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 rounded-[2rem] overflow-hidden backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-500 hover:border-purple-500/30 hover:bg-white/70 dark:hover:bg-white/[0.08] hover:-translate-y-1 group">
            <div class="bg-gradient-to-r from-purple-600 to-fuchsia-600 px-6 py-4 flex items-center gap-3 relative overflow-hidden">
              <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span class="material-symbols-outlined text-white text-xl">group</span>
              <span class="text-white font-black text-sm tracking-widest uppercase">{{ $t('student.parent_seat') }} {{ i + 1 }}</span>
            </div>
            <div class="px-6 py-5 relative">
              <div class="absolute right-0 top-0 w-32 h-32 bg-purple-500/5 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500"></div>
              <div class="flex items-center gap-5">
                <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-[1.25rem] bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-200 dark:border-purple-700/50 flex flex-col items-center justify-center shadow-inner group-hover:border-purple-400 dark:group-hover:border-purple-500 transition-colors">
                  <span class="text-xl sm:text-2xl font-black text-purple-700 dark:text-purple-300 leading-none">{{ seat.seatNumber.split('-')[0] }}</span>
                  <span class="text-xs sm:text-sm font-bold text-purple-500 dark:text-purple-400 mt-1">{{ seat.seatNumber.split('-')[1] }}</span>
                </div>
                <div>
                  <p class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{{ seat.seatNumber }}</p>
                  <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-widest font-bold">{{ sectionLabel(seat.seatNumber) }}</p>
                  <p v-if="seat.guestName" class="text-sm font-black text-purple-600 dark:text-purple-400 mt-2">
                    {{ seat.guestName }}
                    <span v-if="seat.guestRelation" class="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest ml-2 bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-full">{{ relationLabel(seat.guestRelation) }}</span>
                  </p>
                  <div class="flex items-center gap-2 mt-3 bg-purple-50/50 dark:bg-purple-900/10 w-fit px-3 py-1 rounded-lg border border-purple-100/50 dark:border-purple-800/30">
                    <div class="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]"></div>
                    <span class="text-[10px] sm:text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-400">{{ $t('student.parent_zone') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Unassigned parents info -->
          <div v-if="unassignedParents.length > 0" class="p-6 bg-white/40 dark:bg-white/[0.02] border-2 border-dashed border-gray-300 dark:border-white/10 rounded-[2rem] backdrop-blur-xl relative overflow-hidden group hover:border-gray-400 dark:hover:border-white/20 transition-colors">
            <div class="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.02)_10px,rgba(0,0,0,0.02)_20px)] dark:bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,255,255,0.02)_10px,rgba(255,255,255,0.02)_20px)] pointer-events-none"></div>
            <p class="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2 relative z-10">
              <span class="material-symbols-outlined text-sm">hourglass_empty</span>
              {{ $t('student.parents_unassigned') }}
            </p>
            <div class="space-y-3 relative z-10">
              <div v-for="p in unassignedParents" :key="p.name" class="flex items-center justify-between bg-white/50 dark:bg-black/20 p-3 rounded-xl border border-gray-100 dark:border-white/5">
                <span class="text-sm font-black text-gray-800 dark:text-gray-200">{{ p.name }}</span>
                <span class="text-[9px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-500/20">{{ $t('student.will_be_assigned_soon') }}</span>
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

const mapSections = computed(() => {
  const sectionMap = {};
  allOccupiedSeats.value.forEach(seat => {
    const sectionName = seat.seatNumber.split('-')[0] || 'General';
    if (!sectionMap[sectionName]) {
      sectionMap[sectionName] = [];
    }
    sectionMap[sectionName].push({
      id: seat.id,
      number: seat.seatNumber,
      status: 'booked',
      seatType: seat.seatType,
      guestName: seat.occupant
    });
  });

  return Object.entries(sectionMap).map(([name, seats]) => ({
    name: `Section ${name}`,
    columns: Math.min(Math.max(seats.length, 5), 15),
    seats
  }));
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
    const [bookingRes, allSeatsRes, regRes, userRes] = await Promise.all([
      api.get('/seats/my-bookings'),
      api.get('/seats'),
      api.get('/registrations/me').catch(e => e.response?.status === 404 ? { is404: true } : null),
      api.get('/auth/me').catch(() => null),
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
