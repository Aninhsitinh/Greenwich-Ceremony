<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.nav_seat')"
  >
    <div class="min-h-screen bg-transparent pb-10">
      <!-- Header -->
      <SeatHeader
        :isConnected="isConnected"
        v-model:zoom="zoom"
        :isLoading="isLoading"
        @open-assign="openAssignModal"
        @refresh="refreshData"
      />

      <div class="w-full px-4 md:px-6 py-6 space-y-6">

        <!-- Stats -->
        <SeatStats
          :totalCapacity="totalCapacity"
          :availableCount="availableCount"
          :studentCount="studentCount"
          :parentCount="parentCount"
          :notification="notification"
        />

        <!-- Seat Map -->
        <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] border border-gray-200/50 dark:border-white/5 shadow-sm overflow-hidden">
          <!-- Legend -->
          <SeatLegend />

          <!-- Scroll area -->
          <div ref="scrollContainer" class="overflow-auto custom-scrollbar" style="max-height: 75vh; will-change: scroll-position; transform: translate3d(0, 0, 0); backface-visibility: hidden;"
            @mousedown="startDrag" @mouseleave="stopDrag" @mouseup="stopDrag" @mousemove="doDrag"
            :class="{ 'cursor-grab': !isPanning, 'cursor-grabbing select-none': isPanning }">
            <div :style="{ transform: `scale(${zoom}) translate3d(0, 0, 0)`, transformOrigin: 'top center', transition: 'transform 0.2s ease', willChange: 'transform', backfaceVisibility: 'hidden' }" class="py-8 text-center block">
              <div class="inline-block min-w-max text-center">

                <!-- Stage -->
                <div class="flex justify-center gap-16 pt-6 pb-3 px-6">
                  <div class="w-36 h-8 bg-gradient-to-r from-[#003087] to-[#0052CC] rounded-xl text-white text-[10px] font-black tracking-widest uppercase flex items-center justify-center shadow-md shadow-blue-900/20">{{ $t('staff.stage', 'Stage') }}</div>
                  <div class="w-36 h-8 bg-gradient-to-r from-[#003087] to-[#0052CC] rounded-xl text-white text-[10px] font-black tracking-widest uppercase flex items-center justify-center shadow-md shadow-blue-900/20">{{ $t('staff.stage', 'Stage') }}</div>
                </div>

                <!-- Sections -->
                <div class="flex items-start justify-center gap-1 px-4 pb-4 pt-2">
                  <template v-for="section in hallSections" :key="section.label">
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
                      <span class="text-[10px] font-black text-gray-400 mt-2 uppercase tracking-tighter">{{ section.label }}</span>
                    </div>
                  </template>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ══ Assign Seats Modal ══ -->
      <AssignSeatsModal
        :showAssignModal="showAssignModal"
        v-model:assignSearch="assignSearch"
        :assignTarget="assignTarget"
        :assigningSeats="assigningSeats"
        v-model:assignForm="assignForm"
        :filteredStudents="filteredStudents"
        @close="closeAssignModal"
        @select-student="selectAssignStudent"
        @clear-student="assignTarget = null; assignSearch = ''"
        @submit="submitAssign"
        @auto-fill="autoFillSeats"
      />

      <!-- ══ Seat Detail Modal ══ -->
      <SeatDetailModal
        :selectedSeat="selectedSeat"
        @close="closeModal"
        @assign="(seat) => { closeModal(); openAssignModal(seat.id); }"
      />
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import { useStaffSeats } from '@/composables/staff/useStaffSeats';
import SeatHeader from '@/components/seat/SeatHeader.vue';
import SeatStats from '@/components/seat/SeatStats.vue';
import SeatLegend from '@/components/seat/SeatLegend.vue';
import AssignSeatsModal from '@/components/seat/AssignSeatsModal.vue';
import SeatDetailModal from '@/components/seat/SeatDetailModal.vue';

const { t } = useI18n();

const navigation = computed(() => [
  { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
  { path: '/staff/analytics', icon: 'analytics', label: t('staff.nav_analytics') },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
  { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
  { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
  { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
  { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
  { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
]);

const bottomNavigation = computed(() => [
  { path: '/staff', icon: 'home', label: t('staff.nav_home') },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
  { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat', 'Seats') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
]);

const {
  totalCapacity,
  isLoading,
  zoom,
  selectedSeat,
  notification,
  isConnected,
  showAssignModal,
  assignSearch,
  assignTarget,
  assigningSeats,
  assignForm,
  filteredStudents,
  openAssignModal,
  closeAssignModal,
  selectAssignStudent,
  submitAssign,
  scrollContainer,
  isPanning,
  startDrag,
  stopDrag,
  doDrag,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  studentCount,
  parentCount,
  availableCount,
  hallSections,
  getSeatClass,
  getSeatTitle,
  openSeatModal,
  closeModal,
  refreshData,
  initListeners,
  autoFillSeats
} = useStaffSeats();

let cleanup = null;

onMounted(() => {
  cleanup = initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { height: 8px; width: 8px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 8px; }
.dark .custom-scrollbar::-webkit-scrollbar-track { background: #1e293b; }
.dark .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #475569; }
</style>
