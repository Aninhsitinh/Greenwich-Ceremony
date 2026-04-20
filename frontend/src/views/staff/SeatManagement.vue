<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.nav_seat')"
  >
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900/50 pb-10">

    <!-- Exit Focus Mode -->
    <div v-if="isFocusMode" class="fixed bottom-6 right-6 z-50">
      <button @click="isFocusMode = false" class="w-14 h-14 rounded-full bg-indigo-600 text-white shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
        <span class="material-symbols-outlined text-3xl">visibility</span>
      </button>
    </div>

    <div class="w-full px-4 md:px-8 py-6 space-y-6">
      
      <!-- Hero Header -->
      <div v-if="!isFocusMode" class="bg-indigo-600 rounded-3xl p-8 text-white relative overflow-hidden mb-6">
        <div class="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
              <span class="material-symbols-outlined text-4xl">event_seat</span>
            </div>
            <div>
              <p class="text-indigo-100 text-xs font-bold uppercase tracking-widest mb-1">Venue Management</p>
              <h1 class="text-3xl font-black">Seat Assignments</h1>
            </div>
          </div>
          <button @click="isFocusMode = true" class="px-6 py-2.5 bg-white/20 backdrop-blur-md rounded-xl border border-white/30 text-sm font-bold flex items-center gap-2 hover:bg-white/30 transition-all">
            <span class="material-symbols-outlined text-sm">visibility_off</span>
            Focus Mode
          </button>
        </div>
      </div>

      <!-- Stats Grid -->
      <div v-if="!isFocusMode" class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div v-for="stat in statCards" :key="stat.label" class="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="material-symbols-outlined" :class="stat.color">{{ stat.icon }}</span>
            <span class="text-[10px] font-black uppercase tracking-widest text-gray-400">{{ stat.label.split(' ')[0] }}</span>
          </div>
          <p class="text-2xl font-black text-gray-900 dark:text-white">{{ stat.value }}</p>
          <p class="text-xs font-medium text-gray-500 uppercase tracking-tighter">{{ stat.label }}</p>
        </div>
      </div>

      <!-- ═══════════ INTERACTIVE SEAT MAP (Staff Version) ═══════════ -->
      <div class="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
             <div class="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1 shadow-inner">
                <button @click="zoom = Math.max(0.4, +(zoom - 0.1).toFixed(1))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">−</button>
                <span class="text-xs font-bold text-gray-500 w-10 text-center">{{ Math.round(zoom * 100) }}%</span>
                <button @click="zoom = Math.min(1.5, +(zoom + 0.1).toFixed(1))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">+</button>
             </div>
             <h2 class="font-bold text-gray-900 dark:text-white hidden sm:block">Hall Overview</h2>
          </div>
          <div class="flex flex-wrap items-center gap-4">
            <input v-model="searchQuery" type="text" placeholder="Search ID/Name..." class="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none w-48 transition-all" />
            <div class="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              <div class="flex items-center gap-1.5"><div class="w-3 h-3 rounded-[2px] border border-gray-300 bg-white dark:bg-gray-700"></div> Avail</div>
              <div class="flex items-center gap-1.5"><div class="w-3 h-3 rounded-[2px] bg-indigo-500"></div> Stud</div>
              <div class="flex items-center gap-1.5"><div class="w-3 h-3 rounded-[2px] bg-purple-500"></div> Guest</div>
            </div>
          </div>
        </div>

        <div
          ref="scrollContainer"
          class="overflow-auto custom-scrollbar"
          style="max-height: 75vh;"
          @mousedown="startDrag"
          @mouseleave="stopDrag"
          @mouseup="stopDrag"
          @mousemove="doDrag"
          :class="{ 'cursor-grab': !isDragging, 'cursor-grabbing select-none': isDragging }"
        >
          <div :style="{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.2s ease' }" class="py-8">
            
            <!-- Stage -->
            <div class="flex justify-center gap-20 pb-4 px-6">
              <div class="w-48 h-8 bg-orange-400 rounded-lg text-white text-[10px] font-black tracking-[0.4em] uppercase flex items-center justify-center shadow-lg">Stage (FRONT)</div>
              <div class="w-48 h-8 bg-orange-400 rounded-lg text-white text-[10px] font-black tracking-[0.4em] uppercase flex items-center justify-center shadow-lg">Stage (FRONT)</div>
            </div>

            <!-- Hall Sections -->
            <div class="flex items-start justify-center gap-1 px-8 pb-10">
              <template v-for="(section, sIdx) in hallSections" :key="section.label">
                <!-- Section Block -->
                <div class="flex flex-col items-center">
                  <div class="flex flex-col gap-[2px]">
                    <div v-for="row in section.rows" :key="row.label" class="flex gap-[2px]">
                      <button
                        v-for="seat in row.seats" :key="seat.id"
                        @click="openSeatModal(seat)"
                        :title="`${seat.id}: ${seat.occupant || 'Empty'}`"
                        :class="getStaffSeatClass(seat)"
                      ></button>
                    </div>
                  </div>
                  <p class="text-[9px] text-gray-400 font-bold mt-2 tracking-wide uppercase">{{ section.label.split(' · ')[0] }}</p>
                </div>

                <!-- Aisles -->
                <div v-if="sIdx < 5" class="self-stretch flex flex-col items-center justify-end px-1 pb-5">
                   <div class="flex-1 border-l border-dashed" :class="sIdx === 2 ? 'border-l-2 border-gray-400' : 'border-gray-200 dark:border-gray-700'"></div>
                   <span class="text-[7px] text-gray-400 font-bold mt-1">{{ sIdx === 0 || sIdx === 4 ? '1.5m' : sIdx === 2 ? '3m' : '0.55m' }}</span>
                </div>
              </template>
            </div>

            <!-- Walkway -->
            <div class="text-center py-4 border-t border-gray-100 dark:border-gray-800 text-[9px] font-black text-gray-300 uppercase tracking-[0.5em]">
              Entrance / Main Walkway (BACK)
            </div>
          </div>
        </div>
      </div>

      <!-- Detail Modal -->
      <div v-if="selectedSeat" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="closeSeatModal"></div>
        <div class="relative bg-white dark:bg-gray-800 w-full max-w-md p-6 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 animate-fade-in">
          <button @click="closeSeatModal" class="absolute top-4 right-4 text-gray-400 hover:text-gray-900 transition-colors">
            <span class="material-symbols-outlined">close</span>
          </button>

          <div class="text-center mb-6">
            <div class="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center font-black text-xl"
              :class="selectedSeat.seatType === 'guest' ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'">
              {{ selectedSeat.id }}
            </div>
            <h3 class="text-xl font-bold text-gray-900 dark:text-white">Seat Detail</h3>
            <span class="text-[10px] font-black uppercase text-gray-400 tracking-widest">{{ selectedSeat.seatType }}</span>
          </div>

          <div v-if="selectedSeat.status === 'occupied'" class="space-y-4 mb-6">
            <div class="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700 flex items-center gap-4">
               <div class="w-12 h-12 rounded-xl bg-white dark:bg-gray-800 border-2 border-indigo-100 flex items-center justify-center text-2xl shadow-sm">🎓</div>
               <div class="flex-1 min-w-0">
                  <p class="font-black text-gray-900 dark:text-white truncate">{{ selectedSeat.occupant }}</p>
                  <p class="text-xs text-indigo-600 font-bold">{{ selectedSeat.studentId }}</p>
               </div>
            </div>
            
            <div v-if="selectedSeat.seatType === 'guest' && selectedSeat.booking" class="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-2xl border border-purple-100 dark:border-purple-800/30">
               <p class="text-[10px] font-black text-purple-600 uppercase tracking-wider mb-2">Guest Info</p>
               <p class="font-bold text-gray-900 dark:text-white">{{ selectedSeat.booking.guestName || 'N/A' }}</p>
               <p class="text-xs text-gray-500">{{ selectedSeat.booking.guestRelation || 'N/A' }} · {{ selectedSeat.booking.guestPhone || 'No Phone' }}</p>
            </div>
          </div>
          <div v-else class="text-center py-8 text-gray-400 italic">Seat is currently available.</div>

          <!-- Quick Move/Reassign (Staff Power) -->
          <div class="pt-6 border-t border-gray-100 dark:border-gray-700">
             <label class="block text-[10px] font-black text-gray-400 uppercase mb-2">Quick Reassign Seat (Admin)</label>
             <div class="flex gap-2">
                <input v-model="editSeatNumberValue" type="text" class="flex-1 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl font-bold" />
                <button @click="saveSeat" :disabled="isSavingSeat" class="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
                  {{ isSavingSeat ? '...' : 'Save' }}
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import ResponsiveLayout from '@/components/ResponsiveLayout.vue';
import { useToast } from 'vue-toastification';

const { t } = useI18n();
const toast = useToast();

const navigation = [
  { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/logistics', icon: 'inventory_2', label: 'Logistics' },
  { path: '/staff/finance', icon: 'payments', label: 'Finance' },
  { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
  { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
  { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
  { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
];
const bottomNavigation = navigation.slice(0, 5);

const isFocusMode = ref(false);
const zoom = ref(0.7);
const loading = ref(true);
const bookedSeats = ref([]);
const statistics = ref(null);
const searchQuery = ref('');
const selectedSeat = ref(null);
const editSeatNumberValue = ref('');
const isSavingSeat = ref(false);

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
  scrollContainer.value.scrollLeft = scrollLeft.value - (x - startX.value) * 1.5;
};

const statCards = computed(() => [
  { icon: 'chair', value: statistics.value?.totalCapacity || 872, label: 'Capacity', color: 'text-gray-400' },
  { icon: 'event_seat', value: statistics.value?.totalBooked || 0, label: 'Booked', color: 'text-indigo-600' },
  { icon: 'chair_alt', value: statistics.value?.available || 0, label: 'Available', color: 'text-emerald-600' },
  { icon: 'group', value: statistics.value?.guestSeats || 0, label: 'Guests', color: 'text-purple-600' }
]);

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
          
          let matches = true;
          if (searchQuery.value) {
             const q = searchQuery.value.toLowerCase();
             matches = id.toLowerCase().includes(q) || 
                       booking?.occupant?.toLowerCase().includes(q) || 
                       booking?.studentId?.toLowerCase().includes(q);
          }

          return {
            id,
            status: booking ? 'occupied' : 'available',
            occupant: booking?.occupant || null,
            studentId: booking?.studentId || null,
            seatType: booking?.seatType || ( (c+1) % 2 === 1 ? 'student' : 'guest' ),
            booking: booking || null,
            matchesFilter: matches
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

const getStaffSeatClass = (seat) => {
  const base = 'w-[14px] h-[14px] rounded-[2px] transition-all duration-100 flex-shrink-0 border ';
  
  if (!seat.matchesFilter) return base + 'bg-gray-100 dark:bg-gray-900 border-gray-100 dark:border-gray-900 opacity-20';
  
  if (seat.status === 'occupied') {
    return seat.seatType === 'guest' 
      ? base + 'bg-purple-500 border-purple-600 scale-105 shadow-sm'
      : base + 'bg-indigo-500 border-indigo-600 scale-105 shadow-sm';
  }
  
  return base + 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-indigo-400';
};

const loadData = async () => {
  loading.value = true;
  try {
    const res = await api.get('/seats');
    if (res.data.success) {
      bookedSeats.value = res.data.data.bookedSeats || [];
      const total = res.data.data.totalCapacity || 872;
      const booked = bookedSeats.value.length;
      statistics.value = {
        totalCapacity: total,
        totalBooked: booked,
        available: total - booked,
        guestSeats: bookedSeats.value.filter(b => b.seatType === 'guest').length
      };
    }
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const openSeatModal = (seat) => {
  selectedSeat.value = seat;
  editSeatNumberValue.value = seat.id;
};
const closeSeatModal = () => { selectedSeat.value = null; };

const saveSeat = async () => {
    if (!selectedSeat.value || !selectedSeat.value.booking) return;
    isSavingSeat.value = true;
    try {
        const res = await api.patch(`/seats/${selectedSeat.value.booking.id}/admin-update`, {
            newSeatNumber: editSeatNumberValue.value.toUpperCase()
        });
        if (res.data.success) {
            toast.success('Seat assigned successfully');
            await loadData();
            closeSeatModal();
        }
    } catch (err) {
        toast.error(err.response?.data?.message || 'Update failed');
    } finally {
        isSavingSeat.value = false;
    }
};

onMounted(loadData);
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.2s ease-out; }
@keyframes fadeIn { from { opacity: 0; scale: 0.95; } to { opacity: 1; scale: 1; } }
.custom-scrollbar::-webkit-scrollbar { height: 8px; width: 8px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 8px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 8px; }
.dark .custom-scrollbar::-webkit-scrollbar-track { background: #1e293b; }
.dark .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #475569; }
</style>
