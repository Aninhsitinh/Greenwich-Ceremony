<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-10">
    <!-- Sticky Header -->
    <div class="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-2xl border-b border-gray-100 dark:border-gray-800 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm">
      <div class="flex items-center gap-4">
        <button @click="$router.push('/student/dashboard')" class="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
          <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="text-xl font-black text-gray-900 dark:text-white">Seat Selection</h1>
      </div>
      <div class="flex items-center gap-3">
        <!-- Zoom controls (desktop) -->
        <div class="hidden md:flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button @click="zoom = Math.max(0.4, +(zoom - 0.1).toFixed(1))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">−</button>
          <span class="text-xs font-bold text-gray-500 w-10 text-center">{{ Math.round(zoom * 100) }}%</span>
          <button @click="zoom = Math.min(1.5, +(zoom + 0.1).toFixed(1))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">+</button>
        </div>
        <div class="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800">
          <span class="text-xs font-bold">{{ selectedSeats.length }}/1 Selected</span>
        </div>
      </div>
    </div>

    <div class="w-full px-4 md:px-8 py-6 space-y-6">
      <!-- Alerts -->
      <div v-if="successMessage" class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 animate-fade-in max-w-7xl mx-auto">
        <span class="material-symbols-outlined text-emerald-600">check_circle</span>
        <p class="text-emerald-700 font-semibold">{{ successMessage }}</p>
      </div>
      <div v-if="errorMessage" class="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3 animate-fade-in max-w-7xl mx-auto">
        <span class="material-symbols-outlined text-red-600">error</span>
        <p class="text-red-700 font-semibold">{{ errorMessage }}</p>
      </div>

      <!-- Parent Seat Notice -->
      <div class="max-w-7xl mx-auto p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/40 flex items-start gap-3">
        <span class="material-symbols-outlined text-purple-500 flex-shrink-0">info</span>
        <div>
          <p class="font-bold text-purple-800 dark:text-purple-300 text-sm">Khu vực ghế phụ huynh (Hàng A & B)</p>
          <p class="text-xs text-purple-600 dark:text-purple-400 mt-0.5">Hai hàng đầu tiên (A, B) dành riêng cho phụ huynh — Staff sẽ sắp xếp chỗ ngồi cho phụ huynh. Bạn chỉ cần chọn ghế của mình từ hàng C trở đi.</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="max-w-7xl mx-auto w-full grid grid-cols-3 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div class="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <span class="material-symbols-outlined text-gray-500">event_seat</span>
          </div>
          <div>
            <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total</p>
            <p class="text-2xl font-black text-gray-900 dark:text-white">{{ totalCapacity }}</p>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <span class="material-symbols-outlined text-emerald-600">check_circle</span>
          </div>
          <div>
            <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">Available</p>
            <p class="text-2xl font-black text-emerald-600">{{ availableSeats }}</p>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
            <span class="material-symbols-outlined text-indigo-600">bookmark</span>
          </div>
          <div>
            <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">My Selection</p>
            <p class="text-2xl font-black text-indigo-600">{{ selectedSeats.length }}</p>
          </div>
        </div>
      </div>

      <!-- ═══════════ HALL SEAT MAP ═══════════ -->
      <div class="max-w-7xl mx-auto w-full bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-lg overflow-hidden">
        <!-- Map header / legend -->
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="material-symbols-outlined text-indigo-600">event_seat</span>
            <h2 class="font-bold text-gray-900 dark:text-white">Ceremony Hall — Top View</h2>
          </div>
          <div class="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-500">
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded border-2 border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700"></div>Available</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-indigo-600"></div>Selected</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-gray-300 dark:bg-gray-600"></div>Occupied</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-amber-300 border-2 border-amber-400"></div>My Seat</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-purple-300 dark:bg-purple-700"></div>Parent Zone</div>
          </div>
        </div>

        <!-- Scrollable / draggable map -->
        <div
          ref="scrollContainer"
          class="overflow-auto custom-scrollbar"
          style="max-height: 72vh;"
          @mousedown="startDrag"
          @mouseleave="stopDrag"
          @mouseup="stopDrag"
          @mousemove="doDrag"
          :class="{ 'cursor-grab': !isDragging, 'cursor-grabbing select-none': isDragging }"
        >
          <div :style="{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.2s ease' }" class="py-8">

            <!-- ── Stage ── -->
            <div class="flex justify-center gap-16 pt-6 pb-3 px-6">
              <div class="w-36 h-7 bg-orange-400 rounded-md text-white text-[10px] font-black tracking-widest uppercase flex items-center justify-center shadow-md">Stage</div>
              <div class="w-36 h-7 bg-orange-400 rounded-md text-white text-[10px] font-black tracking-widest uppercase flex items-center justify-center shadow-md">Stage</div>
            </div>

            <!-- ── 6 Seat Sections ── -->
            <div class="flex items-start justify-center gap-1 px-4 pb-4 pt-2">
              <template v-for="(section, sIdx) in hallSections" :key="section.label">
                <div class="flex flex-col items-center">
                  <div class="flex flex-col gap-[2px]">
                    <div v-for="row in section.rows" :key="row.label" class="flex gap-[2px]">
                      <button
                        v-for="seat in row.seats" :key="seat.id"
                        @click="toggleSeat(seat)"
                        :disabled="seat.status === 'occupied' || seat.isParentZone"
                        :title="seat.isParentZone ? 'Khu vực ghế phụ huynh (Hàng A/B)' : seat.id"
                        :class="getSeatClass(seat)"
                      ></button>
                    </div>
                  </div>
                  <p class="text-[9px] text-gray-400 font-bold mt-2 tracking-wide uppercase">{{ section.label.split(' · ')[0] }}</p>
                </div>

                <div v-if="sIdx < 5" class="self-stretch flex flex-col items-center justify-end pb-5" 
                  :class="sIdx === 0 || sIdx === 4 ? 'px-2' : sIdx === 2 ? 'px-4' : 'px-1'">
                  <div class="flex-1 border-l border-dashed" 
                    :class="sIdx === 2 ? 'border-l-2 border-gray-400 dark:border-gray-500' : 'border-gray-300 dark:border-gray-600'"></div>
                  <span class="text-[8px] text-gray-400 font-bold whitespace-nowrap mt-1">
                    {{ sIdx === 0 || sIdx === 4 ? '1.5m' : sIdx === 2 ? '3m' : '0.55m' }}
                  </span>
                </div>
              </template>
            </div>

            <!-- Back of Hall label -->
            <div class="text-center py-2 text-[9px] text-gray-400 font-semibold tracking-widest uppercase border-t border-gray-100 dark:border-gray-700">
              Back of Hall · 1.5m walkway
            </div>
          </div>
        </div>
      </div>

      <!-- ═══════ Booking Form & My Bookings ═══════ -->
      <div class="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-6">
        <!-- Booking form -->
        <div v-if="selectedSeats.length > 0" class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm animate-fade-in">
          <div class="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
            <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
              <span class="material-symbols-outlined text-indigo-600">event_seat</span>
            </div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">Confirm Your Seat</h2>
          </div>
          <div class="space-y-4">
            <div v-for="seat in selectedSeats" :key="seat.id"
              class="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30">
              <div class="flex items-center justify-between">
                <div>
                  <span class="font-bold text-gray-900 dark:text-white">My Student Seat</span>
                  <p class="text-xs text-gray-500 mt-0.5">{{ authStore.user?.fullName }}</p>
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">{{ seat.id }}</span>
              </div>
            </div>
          </div>
          <div class="flex gap-3 mt-6 pt-5 border-t border-gray-100 dark:border-gray-700">
            <button @click="clearSelection" class="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">Cancel</button>
            <button @click="confirmBooking" :disabled="isSubmitting"
              class="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm shadow-lg shadow-indigo-200">
              <div v-if="isSubmitting" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Confirm My Seat</span>
            </button>
          </div>
        </div>

        <!-- My confirmed bookings -->
        <div v-if="myBookings.length > 0" class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
          <div class="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100 dark:border-gray-700">
            <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <span class="material-symbols-outlined text-amber-600">bookmark</span>
            </div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">My Confirmed Seats</h2>
          </div>
          <div class="space-y-3">
            <div v-for="b in myBookings" :key="b.id"
              class="flex items-center gap-4 p-4 rounded-xl"
              :class="b.seatType === 'student' ? 'bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30' : 'bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800/30'">
              <div class="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm"
                :class="b.seatType === 'student' ? 'bg-white dark:bg-gray-800 border-2 border-amber-300 text-amber-700 dark:text-amber-400' : 'bg-white dark:bg-gray-800 border-2 border-purple-300 text-purple-700 dark:text-purple-400'">
                {{ b.seatNumber }}
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-bold text-gray-900 dark:text-white truncate">
                  {{ b.seatType === 'student' ? 'My Seat' : (b.guestName || 'Parent Seat') }}
                </p>
                <p class="text-xs text-gray-500 mt-0.5">
                  {{ b.seatType === 'student' ? authStore.user?.fullName : 'Staff sẽ sắp xếp lại vị trí cho phụ huynh' }}
                </p>
              </div>
              <span class="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase"
                :class="b.seatType === 'student' ? 'bg-indigo-100 text-indigo-700' : 'bg-purple-100 text-purple-700'">
                {{ b.seatType === 'student' ? 'Student' : 'Parent' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import api from '@/services/api';

const router = useRouter();
const authStore = useAuthStore();
const { t } = useI18n();
const user = computed(() => authStore.user);

// ── State ──
const selectedSeats = ref([]);
const myBookings = ref([]);
const bookedSeats = ref([]);
const isSubmitting = ref(false);
const successMessage = ref('');
const errorMessage = ref('');
const zoom = ref(0.85);

// ── Drag to scroll ──
const scrollContainer = ref(null);
const isDragging = ref(false);
const startX = ref(0);
const scrollLeft = ref(0);
const startDrag = (e) => {
  if (e.target.closest('button')) return;
  isDragging.value = true;
  startX.value = e.pageX - scrollContainer.value.offsetLeft;
  scrollLeft.value = scrollContainer.value.scrollLeft;
};
const stopDrag = () => { isDragging.value = false; };
const doDrag = (e) => {
  if (!isDragging.value) return;
  e.preventDefault();
  const x = e.pageX - scrollContainer.value.offsetLeft;
  scrollContainer.value.scrollLeft = scrollLeft.value - (x - startX.value) * 2;
};

// ── Capacity ──
const totalCapacity = ref(872);
const availableSeats = ref(872);

const PARENT_ROWS = ['A', 'B'];
const hasStudentSeat = computed(() => myBookings.value.some(b => b.seatType === 'student'));
const myBookingNums = computed(() => myBookings.value.map(b => b.seatNumber));

// ── Hall Sections ──
const hallSections = computed(() => {
  const makeSection = (prefix, rows, cols, label) => {
    const rowLabels = 'ABCDEFGHIJKLMNOPQRST'.split('').slice(0, rows);
    return {
      label: `${label} · ${rows * cols} seats`,
      rows: rowLabels.map(r => ({
        label: r,
        seats: Array.from({ length: cols }, (_, c) => {
          const id = `${prefix}${r}${c + 1}`;
          const booking = bookedSeats.value.find(b => b.seatNumber === id);
          const isParentZone = PARENT_ROWS.includes(r);
          return {
            id,
            status: booking ? 'occupied' : 'available',
            occupant: booking?.occupant || null,
            isParentZone,
            row: r,
            col: c + 1,
            section: prefix.replace('-', '')
          };
        })
      }))
    };
  };

  return [
    makeSection('L1-', 10, 14, 'L-Outer'),
    makeSection('L2-', 10, 14, 'L-Inner'),
    makeSection('CL-', 12, 13, 'C-Left'),
    makeSection('CR-', 12, 13, 'C-Right'),
    makeSection('R1-', 10, 14, 'R-Inner'),
    makeSection('R2-', 10, 14, 'R-Outer'),
  ];
});

// ── Seat class logic ──
const getSeatClass = (seat) => {
  const base = 'w-[14px] h-[14px] rounded-[2px] transition-all duration-100 flex-shrink-0 border ';
  const isMyBooking = myBookingNums.value.includes(seat.id);
  const isSel = selectedSeats.value.some(s => s.id === seat.id);

  if (seat.isParentZone) {
    if (seat.status === 'occupied') return base + 'bg-purple-400 dark:bg-purple-600 border-purple-500 cursor-not-allowed';
    return base + 'bg-purple-100 dark:bg-purple-900/40 border-purple-300 dark:border-purple-700 cursor-not-allowed opacity-70';
  }
  if (isMyBooking) return base + 'bg-amber-300 border-amber-500 cursor-default';
  if (isSel) return base + 'bg-indigo-600 border-indigo-700 scale-110 shadow-sm cursor-pointer';
  if (seat.status === 'occupied') return base + 'bg-gray-300 dark:bg-gray-600 border-gray-300 dark:border-gray-600 cursor-not-allowed';
  return base + 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-500 hover:bg-indigo-100 hover:border-indigo-400 cursor-pointer';
};

// ── Seat interaction ──
const toggleSeat = (seat) => {
  if (seat.status === 'occupied' || myBookingNums.value.includes(seat.id) || seat.isParentZone) return;

  // Nếu đã có ghế SV confirmed → không cho chọn thêm
  if (hasStudentSeat.value) {
    showError('You already have a confirmed student seat.');
    return;
  }

  const index = selectedSeats.value.findIndex(s => s.id === seat.id);
  if (index > -1) {
    selectedSeats.value.splice(index, 1);
  } else {
    // Chỉ cho chọn 1 ghế — swap nếu đã chọn rồi
    selectedSeats.value = [seat];
  }
};

const clearSelection = () => { selectedSeats.value = []; };

const confirmBooking = async () => {
  if (selectedSeats.value.length === 0) return;
  isSubmitting.value = true;
  clearMessages();
  try {
    const seat = selectedSeats.value[0];
    await api.post('/seats/book', { seatNumber: seat.id });
    showSuccess('Seat booked successfully! If you registered a parent, their seat has been auto-assigned in rows A/B.');
    await fetchAvailability();
    await fetchMyBookings();
    clearSelection();
  } catch (error) {
    showError(error.response?.data?.message || 'Failed to book seat.');
  } finally {
    isSubmitting.value = false;
  }
};

// ── Data fetching ──
const fetchAvailability = async () => {
  try {
    const res = await api.get('/seats');
    if (res.data.success) {
      bookedSeats.value = res.data.data.bookedSeats || [];
      totalCapacity.value = res.data.data.totalCapacity || 872;
      availableSeats.value = res.data.data.availableSeats || 872;
    }
  } catch (e) { console.error(e); }
};

const fetchMyBookings = async () => {
  try {
    const res = await api.get('/seats/my-bookings');
    if (res.data.success) myBookings.value = res.data.data.bookings || [];
  } catch (e) { console.error(e); }
};

const showSuccess = (msg) => { successMessage.value = msg; setTimeout(() => { successMessage.value = ''; }, 6000); };
const showError = (msg) => { errorMessage.value = msg; setTimeout(() => { errorMessage.value = ''; }, 5000); };
const clearMessages = () => { successMessage.value = ''; errorMessage.value = ''; };

onMounted(() => {
  fetchAvailability();
  fetchMyBookings();
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}
.custom-scrollbar::-webkit-scrollbar { height: 8px; width: 8px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 8px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #94a3b8; }
.dark .custom-scrollbar::-webkit-scrollbar-track { background: #1e293b; }
.dark .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #475569; }
</style>
