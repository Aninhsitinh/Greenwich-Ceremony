<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-10">
    <!-- Header -->
    <div class="sticky top-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl border-b border-gray-100 dark:border-gray-800 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm">
      <div class="flex items-center gap-4">
        <h1 class="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <span class="material-symbols-outlined text-indigo-600">event_seat</span>
          Seat Management
        </h1>
        <div v-if="isConnected" class="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="text-xs font-bold text-emerald-700">Live</span>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <div class="hidden md:flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button @click="zoom = Math.max(0.3, +(zoom - 0.1).toFixed(1))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">−</button>
          <span class="text-xs font-bold text-gray-500 w-10 text-center">{{ Math.round(zoom * 100) }}%</span>
          <button @click="zoom = Math.min(1.5, +(zoom + 0.1).toFixed(1))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">+</button>
        </div>
        <button @click="refreshData" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" title="Refresh">
          <span class="material-symbols-outlined text-gray-600 dark:text-gray-300" :class="{ 'animate-spin': isLoading }">refresh</span>
        </button>
      </div>
    </div>

    <div class="w-full px-4 md:px-6 py-6 space-y-6">

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Seats</p>
          <p class="text-3xl font-black text-gray-900 dark:text-white mt-1">{{ totalCapacity }}</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">Available</p>
          <p class="text-3xl font-black text-emerald-600 mt-1">{{ availableCount }}</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">Students</p>
          <p class="text-3xl font-black text-indigo-600 mt-1">{{ studentCount }}</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">Parents</p>
          <p class="text-3xl font-black text-purple-600 mt-1">{{ parentCount }}</p>
        </div>
      </div>

      <!-- Notification bar -->
      <div v-if="notification" class="p-3 rounded-xl text-sm font-semibold flex items-center gap-2 animate-fade-in"
        :class="notification.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'">
        <span class="material-symbols-outlined text-base">{{ notification.type === 'success' ? 'check_circle' : 'error' }}</span>
        {{ notification.message }}
      </div>

      <!-- Seat Map -->
      <div class="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-lg overflow-hidden">
        <!-- Legend -->
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-white">
            <span class="material-symbols-outlined text-indigo-500">grid_view</span>
            Hall Map — Drag to rearrange seats
          </div>
          <div class="flex flex-wrap gap-4 text-xs font-semibold text-gray-500">
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded border-2 border-gray-300 bg-white dark:bg-gray-700"></div>Available</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-indigo-500"></div>Student</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-purple-500"></div>Parent</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-purple-100 dark:bg-purple-900/40 border border-purple-300"></div>Parent Zone (A/B)</div>
            <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-amber-300 border border-amber-400"></div>Drag Target</div>
          </div>
        </div>

        <!-- Scroll area -->
        <div ref="scrollContainer" class="overflow-auto custom-scrollbar" style="max-height: 75vh;"
          @mousedown="startDrag" @mouseleave="stopDrag" @mouseup="stopDrag" @mousemove="doDrag"
          :class="{ 'cursor-grab': !isPanning, 'cursor-grabbing select-none': isPanning }">
          <div :style="{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.2s ease' }" class="py-8">

            <!-- Stage -->
            <div class="flex justify-center gap-16 pt-6 pb-3 px-6">
              <div class="w-36 h-7 bg-orange-400 rounded-md text-white text-[10px] font-black tracking-widest uppercase flex items-center justify-center shadow-md">Stage</div>
              <div class="w-36 h-7 bg-orange-400 rounded-md text-white text-[10px] font-black tracking-widest uppercase flex items-center justify-center shadow-md">Stage</div>
            </div>

            <!-- Sections -->
            <div class="flex items-start justify-center gap-1 px-4 pb-4 pt-2">
              <template v-for="(section, sIdx) in hallSections" :key="section.label">
                <div class="flex flex-col items-center">
                  <div class="flex flex-col gap-[2px]">
                    <div v-for="row in section.rows" :key="row.label" class="flex gap-[2px]">
                      <div
                        v-for="seat in row.seats" :key="seat.id"
                        :class="getSeatClass(seat)"
                        :draggable="seat.booking !== null"
                        @dragstart="onDragStart(seat, $event)"
                        @dragend="onDragEnd"
                        @dragover.prevent="onDragOver(seat, $event)"
                        @dragleave="onDragLeave(seat)"
                        @drop="onDrop(seat, $event)"
                        @click="openSeatModal(seat)"
                        :title="getSeatTitle(seat)"
                      ></div>
                    </div>
                  </div>
                  <p class="text-[9px] text-gray-400 font-bold mt-2 tracking-wide uppercase">{{ section.label }}</p>
                </div>
                <div v-if="sIdx < 5" class="self-stretch flex flex-col items-center justify-end pb-5"
                  :class="sIdx === 0 || sIdx === 4 ? 'px-2' : sIdx === 2 ? 'px-4' : 'px-1'">
                  <div class="flex-1 border-l border-dashed"
                    :class="sIdx === 2 ? 'border-l-2 border-gray-400' : 'border-gray-300 dark:border-gray-600'"></div>
                </div>
              </template>
            </div>

            <div class="text-center py-2 text-[9px] text-gray-400 font-semibold tracking-widest uppercase border-t border-gray-100 dark:border-gray-700">
              Back of Hall
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ══ Seat Detail Modal ══ -->
    <Transition name="modal">
      <div v-if="selectedSeat" class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="closeModal">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
        <div class="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-black text-gray-900 dark:text-white">Seat {{ selectedSeat.id }}</h3>
              <p class="text-xs text-gray-500 mt-0.5">
                <span :class="selectedSeat.isParentZone ? 'text-purple-600 font-semibold' : 'text-indigo-600 font-semibold'">
                  {{ selectedSeat.isParentZone ? '🟣 Parent Zone' : '🔵 Student Zone' }}
                </span>
                · {{ selectedSeat.booking ? 'Occupied' : 'Available' }}
              </p>
            </div>
            <button @click="closeModal" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <span class="material-symbols-outlined text-gray-500">close</span>
            </button>
          </div>

          <!-- Content -->
          <div class="px-6 py-5">
            <!-- Available seat -->
            <div v-if="!selectedSeat.booking" class="text-center py-8">
              <div class="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                <span class="material-symbols-outlined text-emerald-500 text-3xl">event_seat</span>
              </div>
              <p class="font-bold text-gray-700 dark:text-gray-300">This seat is available</p>
              <p v-if="selectedSeat.isParentZone" class="text-sm text-gray-500 mt-1">Parent zone — drag a parent booking here</p>
            </div>

            <!-- Occupied seat: Student -->
            <div v-else-if="selectedSeat.booking?.seatType === 'student'" class="space-y-4">
              <div class="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30">
                <p class="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">Student Info</p>
                <p class="font-black text-gray-900 dark:text-white text-lg">{{ selectedSeat.booking.occupant }}</p>
                <p v-if="selectedSeat.booking.studentId" class="text-sm text-gray-600 dark:text-gray-400 mt-0.5">ID: {{ selectedSeat.booking.studentId }}</p>
                <p v-if="selectedSeat.booking.major" class="text-sm text-gray-600 dark:text-gray-400">Major: {{ selectedSeat.booking.major }}</p>
              </div>

              <div v-if="selectedSeat.booking.parentName" class="p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/30">
                <p class="text-xs font-bold text-purple-500 uppercase tracking-wider mb-2">Parent / Guest</p>
                <p class="font-bold text-gray-900 dark:text-white">{{ selectedSeat.booking.parentName }}</p>
                <p v-if="selectedSeat.booking.parentRelation" class="text-sm text-gray-500 capitalize">{{ selectedSeat.booking.parentRelation }}</p>
              </div>
            </div>

            <!-- Occupied seat: Parent -->
            <div v-else-if="selectedSeat.booking?.seatType === 'guest'" class="space-y-4">
              <div class="p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/30">
                <p class="text-xs font-bold text-purple-500 uppercase tracking-wider mb-2">Parent / Guest</p>
                <p class="font-black text-gray-900 dark:text-white text-lg">{{ selectedSeat.booking.parentName || selectedSeat.booking.occupant }}</p>
                <p v-if="selectedSeat.booking.parentRelation" class="text-sm text-gray-500 capitalize">{{ selectedSeat.booking.parentRelation }}</p>
                <p class="text-xs text-gray-400 mt-1">Student: {{ selectedSeat.booking.user?.fullName || 'N/A' }}</p>
              </div>
              <p class="text-xs text-gray-400 text-center">💡 Drag this seat to reassign the parent's position</p>
            </div>
          </div>

          <div class="px-6 pb-6">
            <button @click="closeModal" class="w-full py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">Close</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import api from '@/services/api';
import { io } from 'socket.io-client';

// ── State ──
const bookedSeats = ref([]);
const totalCapacity = ref(872);
const isLoading = ref(false);
const zoom = ref(0.75);
const selectedSeat = ref(null);
const notification = ref(null);
const isConnected = ref(false);

// ── Drag-to-pan (map scrolling) ──
const scrollContainer = ref(null);
const isPanning = ref(false);
const panStart = ref({ x: 0, y: 0, sl: 0, st: 0 });
let panTimeout = null;

const startDrag = (e) => {
  if (e.target.closest('[draggable="true"]')) return;
  isPanning.value = true;
  panStart.value = { x: e.clientX, y: e.clientY, sl: scrollContainer.value.scrollLeft, st: scrollContainer.value.scrollTop };
};
const stopDrag = () => { isPanning.value = false; };
const doDrag = (e) => {
  if (!isPanning.value) return;
  e.preventDefault();
  scrollContainer.value.scrollLeft = panStart.value.sl - (e.clientX - panStart.value.x);
  scrollContainer.value.scrollTop = panStart.value.st - (e.clientY - panStart.value.y);
};

// ── Drag-and-Drop (seat reassignment) ──
const draggingBooking = ref(null); // { bookingId, sourceSeatId }
const dragOverSeatId = ref(null);

const onDragStart = (seat, e) => {
  if (!seat.booking) return;
  draggingBooking.value = { bookingId: seat.booking.id, sourceSeatId: seat.id };
  e.dataTransfer.effectAllowed = 'move';
};
const onDragEnd = () => { dragOverSeatId.value = null; };
const onDragOver = (seat, e) => {
  if (!draggingBooking.value) return;
  dragOverSeatId.value = seat.id;
  e.dataTransfer.dropEffect = 'move';
};
const onDragLeave = (seat) => {
  if (dragOverSeatId.value === seat.id) dragOverSeatId.value = null;
};

const onDrop = async (targetSeat, e) => {
  e.preventDefault();
  dragOverSeatId.value = null;
  if (!draggingBooking.value || draggingBooking.value.sourceSeatId === targetSeat.id) {
    draggingBooking.value = null;
    return;
  }

  const { bookingId, sourceSeatId } = draggingBooking.value;
  draggingBooking.value = null;

  // Validate: parent ghế → chỉ kéo vào parent zone và ngược lại
  const sourceBooking = bookedSeats.value.find(b => b.seatNumber === sourceSeatId);
  if (!sourceBooking) return;

  const targetIsParent = PARENT_ROWS.includes(targetSeat.row);
  if (sourceBooking.seatType === 'student' && targetIsParent) {
    showNotification('error', 'Student seats cannot be moved to the parent zone (Row A/B).');
    return;
  }
  if (sourceBooking.seatType === 'guest' && !targetIsParent) {
    showNotification('error', 'Parent seats must stay in the parent zone (Row A or B).');
    return;
  }

  try {
    await api.patch(`/seats/${bookingId}/drag-move`, { targetSeatNumber: targetSeat.id });
    showNotification('success', `Moved ${sourceSeatId} → ${targetSeat.id}`);
    await refreshData();
  } catch (err) {
    showNotification('error', err.response?.data?.message || 'Move failed.');
  }
};

// ── Constants ──
const PARENT_ROWS = ['A', 'B'];
const studentCount = computed(() => bookedSeats.value.filter(b => b.seatType === 'student').length);
const parentCount = computed(() => bookedSeats.value.filter(b => b.seatType === 'guest').length);
const availableCount = computed(() => totalCapacity.value - bookedSeats.value.length);

// ── Hall sections ──
const hallSections = computed(() => {
  const makeSection = (prefix, rows, cols, label) => {
    const rowLabels = 'ABCDEFGHIJKLMNOPQRST'.split('').slice(0, rows);
    return {
      label,
      rows: rowLabels.map(r => ({
        label: r,
        seats: Array.from({ length: cols }, (_, c) => {
          const id = `${prefix}${r}${c + 1}`;
          const booking = bookedSeats.value.find(b => b.seatNumber === id) || null;
          const isParentZone = PARENT_ROWS.includes(r);
          return { id, booking, isParentZone, row: r, col: c + 1 };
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

// ── Seat styling ──
const getSeatClass = (seat) => {
  const base = 'w-[14px] h-[14px] rounded-[2px] transition-all duration-100 flex-shrink-0 border ';
  if (seat.id === dragOverSeatId.value) return base + 'bg-amber-300 border-amber-400 scale-125 z-10';
  if (seat.isParentZone) {
    if (seat.booking) return base + 'bg-purple-500 border-purple-600 cursor-grab';
    return base + 'bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700 cursor-default';
  }
  if (seat.booking?.seatType === 'student') return base + 'bg-indigo-500 border-indigo-600 cursor-grab';
  if (!seat.booking) return base + 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-500 cursor-default hover:bg-emerald-50';
  return base + 'bg-gray-400 dark:bg-gray-500 border-gray-400 dark:border-gray-500 cursor-default';
};

const getSeatTitle = (seat) => {
  if (!seat.booking) return seat.isParentZone ? `${seat.id} — Parent zone (empty)` : `${seat.id} — Available`;
  return `${seat.id} — ${seat.booking.occupant} (${seat.booking.seatType})`;
};

// ── Modal ──
const openSeatModal = (seat) => { selectedSeat.value = seat; };
const closeModal = () => { selectedSeat.value = null; };

// ── Notifications ──
const showNotification = (type, message) => {
  notification.value = { type, message };
  setTimeout(() => { notification.value = null; }, 4000);
};

// ── Data fetching ──
const refreshData = async () => {
  isLoading.value = true;
  try {
    const res = await api.get('/seats');
    if (res.data.success) {
      bookedSeats.value = res.data.data.bookedSeats || [];
      totalCapacity.value = res.data.data.totalCapacity || 872;
    }
  } catch (e) { console.error(e); } finally { isLoading.value = false; }
};

// ── Socket.io Realtime ──
let socket = null;
const initSocket = () => {
  const BACKEND = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  socket = io(BACKEND, { transports: ['websocket', 'polling'] });
  socket.on('connect', () => {
    isConnected.value = true;
    socket.emit('seats:join');
  });
  socket.on('disconnect', () => { isConnected.value = false; });
  socket.on('seats:updated', async (data) => {
    await refreshData();
    showNotification('success', `Seats updated: ${data.action || 'change'}`);
  });
};

onMounted(() => {
  refreshData();
  initSocket();
});

onUnmounted(() => {
  if (socket) {
    socket.emit('seats:leave');
    socket.disconnect();
  }
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
.custom-scrollbar::-webkit-scrollbar { height: 8px; width: 8px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 8px; }
.dark .custom-scrollbar::-webkit-scrollbar-track { background: #1e293b; }
.dark .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #475569; }
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
