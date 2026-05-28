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

          <!-- Interactive Floor Plan -->
          <div class="bg-white dark:bg-black rounded-3xl border border-gray-100 dark:border-white/10 overflow-hidden shadow-premium">
            <div class="px-5 py-4 border-b border-gray-100 dark:border-white/10 flex justify-between items-center bg-gray-50/50 dark:bg-white/5">
               <h3 class="text-sm font-black text-black dark:text-white uppercase tracking-widest">{{ $t('student.seat_booking_view.interactive_floor_plan') }}</h3>
               <span class="text-[10px] font-bold text-indigo-500 uppercase">{{ $t('student.seat_booking_view.live_view') }}</span>
            </div>
            <InteractiveFloorPlan :my-seats="myBookings" />
          </div>

          <!-- Student Seat -->
          <div v-if="studentSeat" class="bg-white dark:bg-black rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden shadow-sm">
            <div class="bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 flex items-center gap-2">
              <span class="material-symbols-outlined text-white text-lg">school</span>
              <span class="text-white font-bold text-sm">{{ $t('student.student_seat') }}</span>
            </div>
            <div class="px-5 py-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 border-2 border-indigo-200 dark:border-indigo-700 flex flex-col items-center justify-center">
                  <span class="text-lg font-black text-indigo-700 dark:text-indigo-300 leading-none">{{ studentSeat.seatNumber.split('-')[0] }}</span>
                  <span class="text-xs font-bold text-indigo-500">{{ studentSeat.seatNumber.split('-')[1] }}</span>
                </div>
                <div>
                  <p class="text-2xl font-black text-black dark:text-white">{{ studentSeat.seatNumber }}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ sectionLabel(studentSeat.seatNumber) }}</p>
                  <div class="flex items-center gap-1.5 mt-2">
                    <div class="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ $t('student.student_zone') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Parent Seats -->
          <div v-for="(seat, i) in parentSeats" :key="seat.id"
            class="bg-white dark:bg-black rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden shadow-sm">
            <div class="bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-3 flex items-center gap-2">
              <span class="material-symbols-outlined text-white text-lg">group</span>
              <span class="text-white font-bold text-sm">{{ $t('student.parent_seat') }} {{ i + 1 }}</span>
            </div>
            <div class="px-5 py-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-900/30 border-2 border-purple-200 dark:border-purple-700 flex flex-col items-center justify-center">
                  <span class="text-lg font-black text-purple-700 dark:text-purple-300 leading-none">{{ seat.seatNumber.split('-')[0] }}</span>
                  <span class="text-xs font-bold text-purple-500">{{ seat.seatNumber.split('-')[1] }}</span>
                </div>
                <div>
                  <p class="text-2xl font-black text-black dark:text-white">{{ seat.seatNumber }}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ sectionLabel(seat.seatNumber) }}</p>
                  <p v-if="seat.guestName" class="text-sm font-semibold text-purple-600 dark:text-purple-400 mt-1">
                    {{ seat.guestName }}
                    <span v-if="seat.guestRelation" class="text-xs font-normal text-gray-400 capitalize ml-1">({{ relationLabel(seat.guestRelation) }})</span>
                  </p>
                  <div class="flex items-center gap-1.5 mt-2">
                    <div class="w-2 h-2 rounded-full bg-purple-500"></div>
                    <span class="text-xs font-semibold text-purple-600 dark:text-purple-400">{{ $t('student.parent_zone') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Unassigned parents info -->
          <div v-if="unassignedParents.length > 0" class="p-4 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
            <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{{ $t('student.parents_unassigned') }}</p>
            <div class="space-y-2">
              <div v-for="p in unassignedParents" :key="p.name" class="flex items-center justify-between">
                <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ p.name }}</span>
                <span class="text-[10px] font-black text-gray-400 uppercase tracking-tighter italic">{{ $t('student.will_be_assigned_soon') }}</span>
              </div>
            </div>
          </div>

        </div>

      </template>

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';
import InteractiveFloorPlan from '@/components/common/InteractiveFloorPlan.vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const { t } = useI18n();
const authStore = useAuthStore();
const loading = ref(true);
const myBookings = ref([]);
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
    const [bookingRes, regRes, userRes] = await Promise.all([
      api.get('/seats/my-bookings'),
      api.get('/registrations/me').catch(() => null),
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
    }
  } catch (error) {
    console.error('Error fetching seating data:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchData();
});
</script>
