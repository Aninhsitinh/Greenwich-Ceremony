<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('admin.seat_management')"
  >
    <div class="w-full max-w-7xl mx-auto px-4 py-6">
      <!-- Header -->
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">Seat Management</h1>
        <p class="text-gray-600 dark:text-gray-400">Configure seating layout and manage seat assignments</p>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="material-symbols-outlined text-blue-600 text-3xl">event_seat</span>
            <Badge variant="info">Total</Badge>
          </div>
          <p class="text-3xl font-bold text-gray-900 dark:text-white mb-1">{{ totalSeats }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Total Seats</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="material-symbols-outlined text-green-600 text-3xl">check_circle</span>
            <Badge variant="success">Booked</Badge>
          </div>
          <p class="text-3xl font-bold text-gray-900 dark:text-white mb-1">{{ bookedSeats }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Booked</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="material-symbols-outlined text-orange-600 text-3xl">pending</span>
            <Badge variant="warning">Available</Badge>
          </div>
          <p class="text-3xl font-bold text-gray-900 dark:text-white mb-1">{{ availableSeats }}</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Available</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="material-symbols-outlined text-blue-600 text-3xl">percent</span>
            <Badge variant="default">Occupancy</Badge>
          </div>
          <p class="text-3xl font-bold text-gray-900 dark:text-white mb-1">{{ occupancyRate }}%</p>
          <p class="text-sm text-gray-500 dark:text-gray-400">Occupancy Rate</p>
        </div>
      </div>

      <!-- Seating Layout -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">Seating Layout</h2>
          <div class="flex gap-2">
            <button
              @click="showLayoutEditor = true"
              class="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              <span class="material-symbols-outlined">edit</span>
              <span class="hidden sm:inline">Edit Layout</span>
            </button>
            <button class="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90">
              <span class="material-symbols-outlined">save</span>
              <span class="hidden sm:inline">Save Changes</span>
            </button>
          </div>
        </div>

        <!-- Stage -->
        <div class="mb-8">
          <div class="bg-gradient-to-r from-gray-700 to-gray-800 text-white text-center py-4 rounded-xl shadow-lg">
            <span class="material-symbols-outlined text-4xl mb-2">stage</span>
            <p class="font-bold text-lg">STAGE</p>
          </div>
        </div>

        <!-- Seating Grid -->
        <div class="space-y-4">
          <div v-for="section in sections" :key="section.name" class="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4">
            <h3 class="font-bold text-gray-900 dark:text-white mb-4 text-center">{{ section.name }}</h3>
            <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))` }">
              <button
                v-for="seat in section.seats"
                :key="seat.id"
                @click="selectSeat(seat)"
                :class="[
                  'aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-semibold transition-all',
                  seat.status === 'booked' ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 cursor-not-allowed' :
                  seat.status === 'reserved' ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400' :
                  'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-primary/10 hover:border-primary border-2 border-transparent'
                ]"
                :disabled="seat.status === 'booked'"
              >
                <span class="material-symbols-outlined text-lg">{{ seat.status === 'booked' ? 'person' : 'event_seat' }}</span>
                <span class="mt-1">{{ seat.number }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Legend -->
        <div class="mt-6 flex flex-wrap gap-4 justify-center">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg border-2 border-gray-300"></div>
            <span class="text-sm text-gray-600 dark:text-gray-400">Available</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg"></div>
            <span class="text-sm text-gray-600 dark:text-gray-400">Reserved</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg"></div>
            <span class="text-sm text-gray-600 dark:text-gray-400">Booked</span>
          </div>
        </div>
      </div>

      <!-- Seat Assignments -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Seat Assignments</h2>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Seat</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Guest Name</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Student</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Assigned</th>
                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
              <tr v-for="assignment in recentAssignments" :key="assignment.id" class="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td class="px-6 py-4">
                  <span class="font-mono font-bold text-primary">{{ assignment.seatNumber }}</span>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-900 dark:text-white">{{ assignment.guestName }}</span>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <p class="font-semibold text-gray-900 dark:text-white">{{ assignment.studentName }}</p>
                    <p class="text-xs text-gray-500">{{ assignment.studentId }}</p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-sm text-gray-600 dark:text-gray-400">{{ assignment.assignedAt }}</span>
                </td>
                <td class="px-6 py-4">
                  <button
                    @click="unassignSeat(assignment)"
                    class="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                    title="Unassign"
                  >
                    <span class="material-symbols-outlined text-lg">close</span>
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
import ResponsiveLayout from '@/components/ResponsiveLayout.vue';
import Badge from '@/components/Badge.vue';
import api from '@/services/api';

const navigation = [
  { path: '/admin', icon: 'dashboard', label: 'Dashboard' },
  { path: '/admin/students', icon: 'group', label: 'Student Management' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Registrations' },
  { path: '/admin/tickets', icon: 'confirmation_number', label: 'Ticket Management' },
  { path: '/admin/seats', icon: 'event_seat', label: 'Seat Management' },
  { path: '/admin/announcements', icon: 'campaign', label: 'Announcements' },
  { path: '/admin/settings', icon: 'settings', label: 'System Settings' }
];

const bottomNavigation = [
  { path: '/admin', icon: 'home', label: 'Home' },
  { path: '/admin/students', icon: 'group', label: 'Students' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Register' },
  { path: '/admin/settings', icon: 'settings', label: 'Settings' }
];

const showLayoutEditor = ref(false);
const seatBookings = ref([]);
const loading = ref(true);
const venueCapacity = ref(500);

// Fetch real seat bookings from API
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

// Build sections dynamically from real seat bookings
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
    columns: Math.min(seats.length, 12),
    seats
  }));
});

// Recent assignments for the table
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
  console.log('Selected seat:', seat.number);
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

onMounted(() => {
  fetchSeatData();
});
</script>
