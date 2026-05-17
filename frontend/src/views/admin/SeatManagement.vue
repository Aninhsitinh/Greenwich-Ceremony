<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('admin.seat_management')"
  >
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">

      <!-- Header -->
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">Seat Management</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400">Interactive venue map — click any available seat to select it</p>
        </div>
        <button @click="fetchSeatData" class="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-[#003087] dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all">
          <span class="material-symbols-outlined text-lg">refresh</span>
          Refresh
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-2xl p-5 text-white shadow-navy">
          <div class="flex items-center justify-between mb-2">
            <span class="material-symbols-outlined text-3xl opacity-80">event_seat</span>
            <span class="text-[10px] font-bold bg-white/20 px-2 py-1 rounded-full uppercase tracking-wide">Total</span>
          </div>
          <p class="text-3xl font-black">{{ totalSeats }}</p>
          <p class="text-xs text-white/70 mt-1">Total Capacity</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
          <div class="flex items-center justify-between mb-2">
            <span class="material-symbols-outlined text-3xl text-emerald-500">check_circle</span>
            <span class="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded-full uppercase tracking-wide">Booked</span>
          </div>
          <p class="text-3xl font-black text-gray-900 dark:text-white">{{ bookedSeats }}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Booked Seats</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
          <div class="flex items-center justify-between mb-2">
            <span class="material-symbols-outlined text-3xl text-amber-500">event_seat</span>
            <span class="text-[10px] font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-full uppercase tracking-wide">Free</span>
          </div>
          <p class="text-3xl font-black text-gray-900 dark:text-white">{{ availableSeats }}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Available</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
          <div class="flex items-center justify-between mb-2">
            <span class="material-symbols-outlined text-3xl text-[#003087] dark:text-blue-400">percent</span>
            <span class="text-[10px] font-bold bg-blue-100 dark:bg-blue-900/30 text-[#003087] dark:text-blue-400 px-2 py-1 rounded-full uppercase tracking-wide">Rate</span>
          </div>
          <p class="text-3xl font-black text-gray-900 dark:text-white">{{ occupancyRate }}%</p>
          <!-- Progress bar -->
          <div class="mt-2 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r from-[#003087] to-[#0052CC] transition-all duration-1000"
              :style="`width: ${occupancyRate}%`"></div>
          </div>
        </div>
      </div>

      <!-- Seat Map Card -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <!-- Map Header -->
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">map</span>
            Venue Seating Map
          </h2>
          <!-- Zoom Controls -->
          <div class="flex items-center gap-1">
            <button @click="zoomOut" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors" title="Zoom out">
              <span class="material-symbols-outlined text-lg">zoom_out</span>
            </button>
            <span class="text-xs font-bold text-gray-500 px-2 min-w-[3rem] text-center">{{ Math.round(zoom * 100) }}%</span>
            <button @click="zoomIn" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors" title="Zoom in">
              <span class="material-symbols-outlined text-lg">zoom_in</span>
            </button>
            <button @click="resetZoom" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors ml-1" title="Reset zoom">
              <span class="material-symbols-outlined text-lg">fit_screen</span>
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-20">
          <div class="w-12 h-12 border-4 border-[#003087]/20 border-t-[#003087] rounded-full animate-spin mb-4"></div>
          <p class="text-sm text-gray-500 dark:text-gray-400">Loading seat data...</p>
        </div>

        <!-- Seat Map Content -->
        <div v-else class="overflow-auto p-6" style="max-height: 60vh;">
          <div :style="`transform: scale(${zoom}); transform-origin: top center; transition: transform 0.2s ease;`">

            <!-- Stage -->
            <div class="mb-8">
              <div class="bg-gradient-to-r from-[#003087] via-[#0052CC] to-[#003087] text-white text-center py-4 rounded-2xl shadow-navy-lg relative overflow-hidden">
                <div class="absolute inset-0 bg-white/5"></div>
                <span class="material-symbols-outlined text-4xl mb-1 opacity-80 block">stage</span>
                <p class="font-black text-lg tracking-[0.25em] uppercase">Stage / Podium</p>
              </div>
              <!-- Stage connector arrows -->
              <div class="flex justify-center mt-2 mb-1">
                <div class="flex gap-6 text-[#003087]/40 dark:text-blue-600/40">
                  <span class="material-symbols-outlined">arrow_downward</span>
                  <span class="material-symbols-outlined">arrow_downward</span>
                  <span class="material-symbols-outlined">arrow_downward</span>
                </div>
              </div>
            </div>

            <!-- Sections -->
            <div v-if="sections.length === 0" class="text-center py-10 text-gray-400">
              <span class="material-symbols-outlined text-5xl block mb-2">event_seat</span>
              <p class="font-semibold">No seat data available</p>
              <p class="text-sm mt-1">Add seat bookings to see the map</p>
            </div>

            <div v-else class="space-y-6">
              <div v-for="section in sections" :key="section.name" class="relative">
                <!-- Section Label -->
                <div class="flex items-center gap-3 mb-3">
                  <div class="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
                  <span class="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em] px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                    {{ section.name }} · {{ section.seats.length }} seats
                  </span>
                  <div class="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
                </div>

                <!-- Seat Grid -->
                <div class="grid gap-1.5 mx-auto" :style="{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))`, maxWidth: `${section.columns * 42}px` }">
                  <div
                    v-for="seat in section.seats"
                    :key="seat.id"
                    @click="selectSeat(seat)"
                    :title="seat.status === 'booked' ? `${seat.guestName || seat.studentName || 'Occupied'}` : `Seat ${seat.number} — Available`"
                    :class="[
                      'aspect-square rounded-lg flex flex-col items-center justify-center text-[9px] font-bold transition-all duration-200 cursor-pointer relative group',
                      seat.status === 'booked'
                        ? 'bg-[#003087] text-white shadow-sm cursor-default'
                        : seat.status === 'reserved'
                        ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-2 border-amber-400 hover:scale-105'
                        : selectedSeat?.id === seat.id
                        ? 'bg-gradient-to-br from-[#003087] to-[#0052CC] text-white scale-110 shadow-navy ring-2 ring-[#003087]/50'
                        : 'bg-gray-100 dark:bg-gray-700/60 text-gray-500 dark:text-gray-400 hover:bg-[#003087]/10 hover:text-[#003087] dark:hover:bg-blue-900/30 dark:hover:text-blue-400 hover:scale-105 border border-transparent hover:border-[#003087]/30'
                    ]"
                  >
                    <span class="material-symbols-outlined text-[14px] leading-none">
                      {{ seat.status === 'booked' ? 'person' : 'event_seat' }}
                    </span>
                    <span class="mt-0.5 leading-none">{{ seat.number }}</span>

                    <!-- Tooltip on hover for booked seats -->
                    <div v-if="seat.status === 'booked'" class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 pointer-events-none">
                      <div class="bg-gray-900 dark:bg-gray-700 text-white text-[10px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap shadow-xl">
                        {{ seat.guestName || seat.studentName || 'Occupied' }}
                        <div class="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Selected Seat Info Bar -->
        <transition name="fade-up">
          <div v-if="selectedSeat" class="px-6 py-3 bg-[#003087]/5 dark:bg-blue-900/20 border-t border-[#003087]/20 dark:border-blue-700/30 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">event_seat</span>
              <span class="text-sm font-bold text-[#003087] dark:text-blue-300">Seat {{ selectedSeat.number }} selected</span>
            </div>
            <button @click="selectedSeat = null" class="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-semibold">Deselect</button>
          </div>
        </transition>

        <!-- Legend -->
        <div class="px-6 py-4 border-t border-gray-100 dark:border-gray-700 flex flex-wrap gap-4 justify-center">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 bg-gray-100 dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 flex items-center justify-center">
              <span class="material-symbols-outlined text-[12px] text-gray-500">event_seat</span>
            </div>
            <span class="text-xs font-semibold text-gray-600 dark:text-gray-400">Available</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 bg-amber-100 dark:bg-amber-900/30 rounded-lg border-2 border-amber-400 flex items-center justify-center">
              <span class="material-symbols-outlined text-[12px] text-amber-600">event_seat</span>
            </div>
            <span class="text-xs font-semibold text-gray-600 dark:text-gray-400">Reserved</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 bg-[#003087] rounded-lg flex items-center justify-center">
              <span class="material-symbols-outlined text-[12px] text-white">person</span>
            </div>
            <span class="text-xs font-semibold text-gray-600 dark:text-gray-400">Booked</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-lg ring-2 ring-[#003087]/50 flex items-center justify-center">
              <span class="material-symbols-outlined text-[12px] text-white">event_seat</span>
            </div>
            <span class="text-xs font-semibold text-gray-600 dark:text-gray-400">Selected</span>
          </div>
        </div>
      </div>

      <!-- Recent Assignments Table -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">assignment</span>
            Recent Seat Assignments
          </h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Seat</th>
                <th class="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Guest Name</th>
                <th class="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Student</th>
                <th class="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Assigned</th>
                <th class="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
              <tr v-if="recentAssignments.length === 0">
                <td colspan="5" class="px-6 py-10 text-center text-gray-400 dark:text-gray-500">
                  <span class="material-symbols-outlined text-4xl block mb-2">inbox</span>
                  No seat assignments yet
                </td>
              </tr>
              <tr v-for="assignment in recentAssignments" :key="assignment.id" class="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                <td class="px-6 py-4">
                  <span class="font-mono font-black text-[#003087] dark:text-blue-400 bg-[#003087]/5 dark:bg-blue-900/20 px-2.5 py-1 rounded-lg text-sm">{{ assignment.seatNumber }}</span>
                </td>
                <td class="px-6 py-4">
                  <span class="text-sm text-gray-900 dark:text-white font-medium">{{ assignment.guestName }}</span>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <p class="text-sm font-semibold text-gray-900 dark:text-white">{{ assignment.studentName }}</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ assignment.studentId }}</p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ assignment.assignedAt }}</span>
                </td>
                <td class="px-6 py-4">
                  <button
                    @click="unassignSeat(assignment)"
                    class="p-2 text-[#C8102E] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                    title="Unassign seat"
                  >
                    <span class="material-symbols-outlined text-lg">remove_circle</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import Badge from '@/components/common/Badge.vue';
import api from '@/services/api';

const navigation = [
  { path: '/admin', icon: 'dashboard', label: 'Dashboard' },
  { path: '/admin/students', icon: 'group', label: 'Student Management' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Registrations' },
  { path: '/admin/tickets', icon: 'confirmation_number', label: 'Ticket Management' },
  { path: '/admin/seats', icon: 'event_seat', label: 'Seat Management' },
  { path: '/admin/audit-logs', icon: 'policy', label: 'Audit Logs' },
  { path: '/admin/settings', icon: 'settings', label: 'System Settings' }
];

const bottomNavigation = [
  { path: '/admin', icon: 'home', label: 'Home' },
  { path: '/admin/students', icon: 'group', label: 'Students' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Register' },
  { path: '/admin/audit-logs', icon: 'policy', label: 'Audit Logs' },
  { path: '/admin/settings', icon: 'settings', label: 'Settings' }
];

const showLayoutEditor = ref(false);
const seatBookings = ref([]);
const loading = ref(true);
const venueCapacity = ref(500);
const selectedSeat = ref(null);
const zoom = ref(1);

const zoomIn = () => { zoom.value = Math.min(zoom.value + 0.15, 2); };
const zoomOut = () => { zoom.value = Math.max(zoom.value - 0.15, 0.4); };
const resetZoom = () => { zoom.value = 1; };

const fetchSeatData = async () => {
  loading.value = true;
  try {
    const [bookingsRes, settingsRes] = await Promise.all([
      api.get('/seats/all'),
      api.get('/settings')
    ]);
    seatBookings.value = bookingsRes.data.data?.bookings || bookingsRes.data.data || [];
    venueCapacity.value = settingsRes.data.data?.venueCapacity || 500;
  } catch (error) {
    console.error('Error fetching seat data:', error);
    seatBookings.value = [];
  } finally {
    loading.value = false;
  }
};

// Build sections dynamically from real seat bookings (unchanged logic)
const sections = computed(() => {
  const sectionMap = {};
  seatBookings.value.forEach(booking => {
    const sectionName = booking.seatSection || 'General';
    if (!sectionMap[sectionName]) {
      sectionMap[sectionName] = [];
    }
    sectionMap[sectionName].push({
      id: booking.id,
      number: booking.seatNumber,
      status: booking.status === 'cancelled' ? 'available' : 'booked',
      guestName: booking.guestName,
      studentName: booking.user?.fullName
    });
  });

  return Object.entries(sectionMap).map(([name, seats]) => ({
    name: `Section ${name}`,
    columns: Math.min(Math.max(seats.length, 5), 15),
    seats
  }));
});

const recentAssignments = computed(() => {
  return seatBookings.value
    .filter(b => b.status !== 'cancelled')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 20)
    .map(b => ({
      id: b.id,
      seatNumber: b.seatNumber,
      guestName: b.guestName || 'Student Seat',
      studentName: b.user?.fullName || 'Unknown',
      studentId: b.user?.studentId || 'N/A',
      assignedAt: new Date(b.createdAt).toLocaleString('en-GB')
    }));
});

const totalSeats = computed(() => venueCapacity.value);
const bookedSeats = computed(() => seatBookings.value.filter(s => s.status !== 'cancelled').length);
const availableSeats = computed(() => venueCapacity.value - bookedSeats.value);
const occupancyRate = computed(() => {
  if (totalSeats.value === 0) return 0;
  return Math.round((bookedSeats.value / totalSeats.value) * 100);
});

const selectSeat = (seat) => {
  if (seat.status === 'booked') return;
  selectedSeat.value = selectedSeat.value?.id === seat.id ? null : seat;
};

const unassignSeat = async (assignment) => {
  if (confirm(`Unassign seat ${assignment.seatNumber}?`)) {
    try {
      await api.delete(`/seats/${assignment.id}`);
      await fetchSeatData();
    } catch (error) {
      console.error('Error unassigning seat:', error);
      alert('Failed to unassign seat');
    }
  }
};

onMounted(() => { fetchSeatData(); });
</script>

<style scoped>
.fade-up-enter-active { transition: all 0.25s ease; }
.fade-up-leave-active { transition: all 0.2s ease; }
.fade-up-enter-from { opacity: 0; transform: translateY(8px); }
.fade-up-leave-to { opacity: 0; transform: translateY(8px); }
</style>
