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
        <VenueSeatMap 
          v-else
          :sections="sections"
          :zoom="zoom"
          :selectedSeatId="selectedSeat?.id"
          @select-seat="selectSeat"
        />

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
          <table class="w-full hidden md:table">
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
              <tr v-for="assignment in recentAssignments" :key="assignment.id" class="table-row-hover hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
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

          <!-- Mobile Card List -->
          <div class="block md:hidden divide-y divide-gray-100 dark:divide-gray-700">
            <div v-if="recentAssignments.length === 0" class="px-6 py-10 text-center text-gray-400 dark:text-gray-500">
              <span class="material-symbols-outlined text-4xl block mb-2">inbox</span>
              No seat assignments yet
            </div>
            <div v-else v-for="assignment in recentAssignments" :key="assignment.id" class="p-4 space-y-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
              <div class="flex items-center justify-between">
                <span class="font-mono font-black text-[#003087] dark:text-blue-400 bg-[#003087]/5 dark:bg-blue-900/20 px-2.5 py-1 rounded-lg text-xs">Seat {{ assignment.seatNumber }}</span>
                <button
                  @click="unassignSeat(assignment)"
                  class="p-2 text-[#C8102E] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                  title="Unassign seat"
                >
                  <span class="material-symbols-outlined text-lg">remove_circle</span>
                </button>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p class="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Guest Name</p>
                  <p class="text-gray-900 dark:text-white font-medium mt-0.5">{{ assignment.guestName }}</p>
                </div>
                <div>
                  <p class="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Assigned</p>
                  <p class="text-gray-500 dark:text-gray-400 mt-0.5">{{ assignment.assignedAt }}</p>
                </div>
              </div>
              <div class="pt-2 border-t border-gray-100 dark:border-gray-700/50">
                <p class="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Student</p>
                <div class="flex justify-between items-center mt-0.5">
                  <span class="text-gray-900 dark:text-white font-semibold text-xs">{{ assignment.studentName }}</span>
                  <span class="text-gray-500 dark:text-gray-400 text-xs font-mono">{{ assignment.studentId }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { useAdminNavigation } from '@/composables/admin/useAdminNavigation';

const { navigation, bottomNavigation } = useAdminNavigation();
import { useAdminSeats } from '@/composables/admin/useAdminSeats';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import VenueSeatMap from '@/components/seat/VenueSeatMap.vue';

const {
  loading,
  selectedSeat,
  zoom,
  zoomIn,
  zoomOut,
  resetZoom,
  fetchSeatData,
  sections,
  recentAssignments,
  totalSeats,
  bookedSeats,
  availableSeats,
  occupancyRate,
  selectSeat,
  unassignSeat
} = useAdminSeats();
</script>

<style scoped>
.fade-up-enter-active { transition: all 0.25s ease; }
.fade-up-leave-active { transition: all 0.2s ease; }
.fade-up-enter-from { opacity: 0; transform: translateY(8px); }
.fade-up-leave-to { opacity: 0; transform: translateY(8px); }
</style>
