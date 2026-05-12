<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">

    <!-- Header -->
    <div class="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center gap-3">
      <button @click="$router.back()" class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        <span class="material-symbols-outlined text-gray-600 dark:text-gray-400">arrow_back</span>
      </button>
      <div>
        <h1 class="font-black text-gray-900 dark:text-white text-lg leading-none">Ghế Ngồi Của Tôi</h1>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Thông tin ghế do Staff sắp xếp</p>
      </div>
    </div>

    <div class="max-w-lg mx-auto px-4 py-6 space-y-5">

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col items-center py-16">
        <div class="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p class="text-gray-500 dark:text-gray-400 font-medium">Đang tải thông tin ghế...</p>
      </div>

      <template v-else>

        <!-- ── Chưa thanh toán ── -->
        <div v-if="!isPaid" class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-5">
          <div class="flex items-start gap-3">
            <span class="material-symbols-outlined text-amber-500 text-2xl flex-shrink-0">schedule</span>
            <div>
              <p class="font-bold text-amber-800 dark:text-amber-300">Chờ hoàn tất thanh toán</p>
              <p class="text-sm text-amber-700 dark:text-amber-400 mt-1">Sau khi bạn hoàn tất thanh toán, Staff sẽ sắp xếp ghế ngồi cho bạn và phụ huynh. Bạn sẽ được thông báo qua hệ thống.</p>
            </div>
          </div>
        </div>

        <!-- ── Đã thanh toán nhưng chưa có ghế ── -->
        <div v-else-if="isPaid && myBookings.length === 0" class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-2xl p-5">
          <div class="flex items-start gap-3">
            <span class="material-symbols-outlined text-blue-500 text-2xl flex-shrink-0">event_seat</span>
            <div>
              <p class="font-bold text-blue-800 dark:text-blue-300">Đang xử lý ghế ngồi</p>
              <p class="text-sm text-blue-700 dark:text-blue-400 mt-1">Bạn đã thanh toán thành công! Staff đang sắp xếp ghế cho bạn. Vui lòng kiểm tra lại sau.</p>
            </div>
          </div>
        </div>

        <!-- ── Danh sách ghế đã được gán ── -->
        <div v-if="myBookings.length > 0" class="space-y-4">

          <!-- Ghế sinh viên -->
          <div v-if="studentSeat" class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <div class="bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 flex items-center gap-2">
              <span class="material-symbols-outlined text-white text-lg">school</span>
              <span class="text-white font-bold text-sm">Ghế Sinh Viên</span>
            </div>
            <div class="px-5 py-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 border-2 border-indigo-200 dark:border-indigo-700 flex flex-col items-center justify-center">
                  <span class="text-lg font-black text-indigo-700 dark:text-indigo-300 leading-none">{{ studentSeat.seatNumber.split('-')[0] }}</span>
                  <span class="text-xs font-bold text-indigo-500">{{ studentSeat.seatNumber.split('-')[1] }}</span>
                </div>
                <div>
                  <p class="text-2xl font-black text-gray-900 dark:text-white">{{ studentSeat.seatNumber }}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ sectionLabel(studentSeat.seatNumber) }}</p>
                  <div class="flex items-center gap-1.5 mt-2">
                    <div class="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Khu vực sinh viên</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Ghế phụ huynh -->
          <div v-for="(seat, i) in parentSeats" :key="seat.id"
            class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <div class="bg-gradient-to-r from-purple-600 to-violet-600 px-5 py-3 flex items-center gap-2">
              <span class="material-symbols-outlined text-white text-lg">group</span>
              <span class="text-white font-bold text-sm">Ghế Phụ Huynh {{ i + 1 }}</span>
            </div>
            <div class="px-5 py-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-900/30 border-2 border-purple-200 dark:border-purple-700 flex flex-col items-center justify-center">
                  <span class="text-lg font-black text-purple-700 dark:text-purple-300 leading-none">{{ seat.seatNumber.split('-')[0] }}</span>
                  <span class="text-xs font-bold text-purple-500">{{ seat.seatNumber.split('-')[1] }}</span>
                </div>
                <div>
                  <p class="text-2xl font-black text-gray-900 dark:text-white">{{ seat.seatNumber }}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ sectionLabel(seat.seatNumber) }}</p>
                  <p v-if="seat.guestName" class="text-sm font-semibold text-purple-600 dark:text-purple-400 mt-1">
                    {{ seat.guestName }}
                    <span v-if="seat.guestRelation" class="text-xs font-normal text-gray-400 capitalize ml-1">({{ relationLabel(seat.guestRelation) }})</span>
                  </p>
                  <div class="flex items-center gap-1.5 mt-2">
                    <div class="w-2 h-2 rounded-full bg-purple-500"></div>
                    <span class="text-xs font-semibold text-purple-600 dark:text-purple-400">Khu vực phụ huynh</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Phụ huynh chưa có ghế -->
          <div v-if="unassignedParents.length > 0" v-for="(p, i) in unassignedParents" :key="i"
            class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 px-5 py-4 flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
              <span class="material-symbols-outlined text-gray-400 text-2xl">event_seat</span>
            </div>
            <div>
              <p class="font-bold text-gray-700 dark:text-gray-300">{{ p.name }} <span class="text-xs font-normal text-gray-400">({{ relationLabel(p.relation) }})</span></p>
              <p class="text-sm text-gray-400 mt-0.5">Chờ Staff sắp xếp ghế</p>
            </div>
          </div>
        </div>

        <!-- ── Info box ── -->
        <div class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <div class="flex items-start gap-3">
            <span class="material-symbols-outlined text-gray-400 text-xl flex-shrink-0">info</span>
            <div class="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <p><strong class="text-gray-900 dark:text-white">Ghế sinh viên</strong> — Khu vực C-Left và C-Right (trung tâm).</p>
              <p><strong class="text-gray-900 dark:text-white">Ghế phụ huynh</strong> — Khu vực L-Outer, L-Inner, R-Inner, R-Outer (bên ngoài).</p>
              <p class="text-xs text-gray-400">Nếu có thay đổi, vui lòng liên hệ Staff tại quầy lễ tân.</p>
            </div>
          </div>
        </div>

      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';

const authStore = useAuthStore();
const loading = ref(true);
const myBookings = ref([]);
const isPaid = ref(false);
const registration = ref(null);

const studentSeat = computed(() => myBookings.value.find(b => b.seatType === 'student') || null);
const parentSeats = computed(() => myBookings.value.filter(b => b.seatType === 'guest'));

// Phụ huynh đã đăng ký tên nhưng chưa được gán ghế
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
  const map = { L1: 'L-Outer (Phụ huynh)', L2: 'L-Inner (Phụ huynh)', CL: 'C-Left (Sinh viên)', CR: 'C-Right (Sinh viên)', R1: 'R-Inner (Phụ huynh)', R2: 'R-Outer (Phụ huynh)' };
  return map[section] || section;
};

const relationLabel = (rel) => {
  const map = { parent: 'Cha/Mẹ', sibling: 'Anh/Chị/Em', friend: 'Bạn bè', other: 'Khác' };
  return map[rel] || rel || '';
};

const fetchData = async () => {
  loading.value = true;
  try {
    const [bookingRes, regRes, userRes] = await Promise.all([
      api.get('/seats/my-bookings'),
      api.get('/registrations/me').catch(() => null),
      api.get('/auth/me').catch(() => null),
    ]);

    if (bookingRes.data.success) {
      myBookings.value = bookingRes.data.data.bookings || [];
    }

    if (userRes?.data?.success) {
      const userData = userRes.data.data.user || userRes.data.data;
      isPaid.value = userData.journeyPaymentCompleted || false;
      // Đồng bộ lại authStore nếu cần
      if (authStore.user) {
        authStore.user.journeyPaymentCompleted = isPaid.value;
      }
    } else {
      isPaid.value = authStore.user?.journeyPaymentCompleted || false;
    }

    if (regRes?.data?.success) {
      const regs = regRes.data.data.registrations || regRes.data.data;
      registration.value = Array.isArray(regs) ? regs[0] : regs;
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchData);
</script>
