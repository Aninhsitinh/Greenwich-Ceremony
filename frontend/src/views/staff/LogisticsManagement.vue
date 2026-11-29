<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.logistics_management', 'Logistics Management')"
  >
  <div class="min-h-screen bg-transparent pb-10">
    <!-- Main Content Flow -->
    <div class="w-full max-w-7xl mx-auto px-4 py-8 space-y-10">
      <!-- Hero Section -->
      <div class="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-[#003087] via-blue-600 to-[#0052CC] p-6 sm:p-8 lg:p-10 shadow-2xl border border-white/10 text-white">
        <div class="absolute inset-0">
          <div class="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div class="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" style="animation-delay: 1s;"></div>
        </div>
        
        <div class="relative z-10">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border-2 border-white/30">
              <span class="material-symbols-outlined text-4xl">inventory_2</span>
            </div>
            <div>
              <p class="text-white/80 text-sm font-semibold uppercase tracking-wider">{{ $t('staff.attendance_logistics', 'Attendance & Logistics') }}</p>
              <h1 class="text-2xl sm:text-4xl font-black">{{ $t('staff.item_collection', 'Item Collection') }}</h1>
            </div>
          </div>
          <p class="text-white/90 text-sm sm:text-lg max-w-2xl">{{ $t('staff.track_collection_desc', 'Track and confirm invitation and wristband collection for students') }}</p>
        </div>
      </div>

      <!-- Search & Filters -->
      <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2rem] p-4 md:p-6 shadow-sm border border-gray-200/50 dark:border-white/5">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="relative md:col-span-2">
            <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">search</span>
            </div>
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="$t('staff.search_student_id_name', 'Search by student ID or name...')"
              class="w-full pl-12 pr-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-transparent rounded-xl focus:border-[#003087] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-black/40 transition-all text-gray-900 dark:text-white backdrop-blur-sm"
            />
          </div>
        </div>
      </div>

      <!-- Student List -->
      <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2.5rem] shadow-sm overflow-hidden border border-gray-200/50 dark:border-white/5">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse hidden md:table">
            <thead>
              <tr class="bg-white/40 dark:bg-white/5 border-b border-gray-200/50 dark:border-white/5 backdrop-blur-sm">
                <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">{{ $t('staff.student', 'Student') }}</th>
                <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">{{ $t('staff.invitation', 'Invitation') }}</th>
                <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">{{ $t('staff.wristband', 'Wristband') }}</th>
                <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <div class="flex flex-col gap-1">
                    <span>{{ $t('staff.confirmation', 'Confirmation / Status') }}</span>
                    <select v-model="filterStatus" class="mt-1 bg-transparent border-b border-gray-300 dark:border-gray-600 outline-none text-xs font-semibold text-gray-900 dark:text-white w-full cursor-pointer focus:border-[#003087]">
                      <option value="all" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('common.all', 'All') }}</option>
                      <option value="pending" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.pending', 'Pending') }}</option>
                      <option value="completed" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.completed', 'Completed') }}</option>
                    </select>
                  </div>
                </th>
                <th class="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">{{ $t('common.actions', 'Actions') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
              <tr v-if="loading" v-for="i in 5" :key="i" class="animate-pulse">
                <td colspan="5" class="px-6 py-4 h-16 bg-gray-50/50 dark:bg-gray-800/50"></td>
              </tr>
              <tr 
                v-else 
                v-for="reg in filteredRegistrations" 
                :key="reg.id"
                class="hover:bg-white/50 dark:hover:bg-white/5 transition-colors"
                :class="{'opacity-50': processingId === reg.id}"
              >
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-400 flex items-center justify-center font-black shadow-sm">
                      {{ reg.user?.fullName?.charAt(0) || '?' }}
                    </div>
                    <div>
                      <p class="font-bold text-gray-900 dark:text-white">{{ reg.user?.fullName }}</p>
                      <p class="text-xs text-gray-500 font-mono">{{ reg.user?.studentId }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 text-center">
                  <button 
                    @click="toggleItem(reg, 'invitation')"
                    :disabled="processingId === reg.id"
                    class="w-10 h-10 rounded-xl transition-all flex items-center justify-center mx-auto border-2 shadow-sm"
                    :class="reg.invitationCollected 
                      ? 'bg-emerald-500 border-emerald-600 text-white' 
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-300 hover:border-emerald-400'"
                  >
                    <span class="material-symbols-outlined">{{ reg.invitationCollected ? 'check_circle' : 'mail' }}</span>
                  </button>
                </td>
                <td class="px-6 py-4 text-center">
                  <button 
                    @click="toggleItem(reg, 'wristband')"
                    :disabled="processingId === reg.id"
                    class="w-10 h-10 rounded-xl transition-all flex items-center justify-center mx-auto border-2 shadow-sm"
                    :class="reg.wristbandCollected 
                      ? 'bg-blue-500 border-blue-600 text-white' 
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-300 hover:border-blue-400'"
                  >
                    <span class="material-symbols-outlined">{{ reg.wristbandCollected ? 'check_circle' : 'watch' }}</span>
                  </button>
                </td>
                <td class="px-6 py-4">
                  <div v-if="reg.collectionConfirmedAt" class="space-y-1">
                    <p class="text-xs font-bold text-gray-900 dark:text-white">
                      {{ formatDate(reg.collectionConfirmedAt) }}
                    </p>
                    <p class="text-[10px] text-gray-500">{{ $t('staff.by', 'By') }}: {{ reg.collectionConfirmedBy?.fullName || $t('staff.staff', 'Staff') }}</p>
                  </div>
                  <span v-else class="text-[10px] text-gray-400 font-medium">{{ $t('staff.not_confirmed', 'Not confirmed') }}</span>
                </td>
                <td class="px-6 py-4 text-right">
                  <button 
                    v-if="!reg.invitationCollected || !reg.wristbandCollected"
                    @click="collectAll(reg)"
                    :disabled="processingId === reg.id"
                    class="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-black rounded-lg hover:scale-105 transition-all shadow-md"
                  >
                    {{ $t('staff.collect_all', 'Collect All') }}
                  </button>
                  <span v-else class="text-emerald-500 font-black text-xs uppercase tracking-widest">
                    {{ $t('staff.completed', 'Completed') }}
                  </span>
                </td>
              </tr>
              <tr v-if="!loading && filteredRegistrations.length === 0">
                <td colspan="5" class="px-6 py-20 text-center">
                  <span class="material-symbols-outlined text-gray-300 text-6xl mb-2">person_off</span>
                  <p class="text-gray-500 font-medium">{{ $t('staff.no_students_found', 'No students found matching your search') }}</p>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Mobile Card Layout (hidden on desktop) -->
          <div class="block md:hidden divide-y divide-gray-100 dark:divide-gray-700">
            <div v-if="loading" v-for="i in 3" :key="i" class="p-4 animate-pulse space-y-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                <div class="flex-1 space-y-2">
                  <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                  <div class="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                </div>
              </div>
              <div class="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            </div>
            
            <template v-else>
              <div 
                v-for="reg in filteredRegistrations" 
                :key="reg.id"
                class="p-4 space-y-4 hover:bg-white/50 dark:hover:bg-white/5 transition-colors"
                :class="{'opacity-50': processingId === reg.id}"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-400 flex items-center justify-center font-black shadow-sm">
                      {{ reg.user?.fullName?.charAt(0) || '?' }}
                    </div>
                    <div>
                      <p class="font-bold text-gray-900 dark:text-white text-sm">{{ reg.user?.fullName }}</p>
                      <p class="text-xs text-gray-500 font-mono">{{ reg.user?.studentId }}</p>
                    </div>
                  </div>
                  
                  <div>
                    <button 
                      v-if="!reg.invitationCollected || !reg.wristbandCollected"
                      @click="collectAll(reg)"
                      :disabled="processingId === reg.id"
                      class="px-3 py-1.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-[10px] font-black rounded-lg hover:scale-105 transition-all shadow-md"
                    >
                      {{ $t('staff.collect_all', 'Collect All') }}
                    </button>
                    <span v-else class="text-emerald-500 font-black text-[10px] uppercase tracking-widest">
                      {{ $t('staff.completed', 'Completed') }}
                    </span>
                  </div>
                </div>

                <!-- Items Status Toggles -->
                <div class="grid grid-cols-2 gap-3">
                  <button 
                    @click="toggleItem(reg, 'invitation')"
                    :disabled="processingId === reg.id"
                    class="flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 transition-all font-semibold text-xs shadow-sm"
                    :class="reg.invitationCollected 
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-400 hover:border-emerald-400'"
                  >
                    <span class="material-symbols-outlined text-sm">{{ reg.invitationCollected ? 'check_circle' : 'mail' }}</span>
                    <span>{{ $t('staff.invitation', 'Invitation') }}</span>
                  </button>

                  <button 
                    @click="toggleItem(reg, 'wristband')"
                    :disabled="processingId === reg.id"
                    class="flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 transition-all font-semibold text-xs shadow-sm"
                    :class="reg.wristbandCollected 
                      ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400' 
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-400 hover:border-blue-400'"
                  >
                    <span class="material-symbols-outlined text-sm">{{ reg.wristbandCollected ? 'check_circle' : 'watch' }}</span>
                    <span>{{ $t('staff.wristband', 'Wristband') }}</span>
                  </button>
                </div>

                <!-- Confirmation Log -->
                <div v-if="reg.collectionConfirmedAt" class="text-[10px] text-gray-500 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50 p-2 rounded-lg">
                  <span>{{ $t('staff.confirmed', 'Confirmed') }}: {{ formatDate(reg.collectionConfirmedAt) }}</span>
                  <span>{{ $t('staff.by', 'By') }}: {{ reg.collectionConfirmedBy?.fullName || $t('staff.staff', 'Staff') }}</span>
                </div>
              </div>

              <div v-if="filteredRegistrations.length === 0" class="p-8 text-center">
                <span class="material-symbols-outlined text-gray-300 text-5xl mb-2">person_off</span>
                <p class="text-gray-500 text-sm font-medium">{{ $t('staff.no_students_found', 'No students found matching your search') }}</p>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import socketService from '@/services/socketService';
import { useAuthStore } from '@/stores/auth';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const { t } = useI18n();

const navigation = [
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
];
const bottomNavigation = [
  { path: '/staff', icon: 'home', label: t('staff.nav_home') },
  { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
  { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat', 'Seats') },
  { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
  { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
];

const toast = useToast();
const authStore = useAuthStore();

const registrations = ref([]);
const loading = ref(true);
const processingId = ref(null);
let recentlyUpdatedByMeId = null;
const searchQuery = ref('');
const filterStatus = ref('all');

const filteredRegistrations = computed(() => {
  let filtered = registrations.value;
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    filtered = filtered.filter(r => 
      r.user?.fullName?.toLowerCase().includes(q) || 
      r.user?.studentId?.toLowerCase().includes(q)
    );
  }
  
  if (filterStatus.value === 'pending') {
    filtered = filtered.filter(r => !r.invitationCollected || !r.wristbandCollected);
  } else if (filterStatus.value === 'completed') {
    filtered = filtered.filter(r => r.invitationCollected && r.wristbandCollected);
  }
  
  return filtered;
});

const loadRegistrations = async () => {
  loading.value = true;
  try {
    const response = await api.get('/registrations', { params: { limit: 1000 } });
    if (response.data.success) {
      registrations.value = response.data.data.registrations || [];
    }
  } catch (error) {
    console.error('Error loading registrations:', error);
    toast.error(t('staff.failed_load_students', 'Failed to load students'));
  } finally {
    loading.value = false;
  }
};

const toggleItem = async (reg, item) => {
  processingId.value = reg.id;
  try {
    const payload = {};
    if (item === 'invitation') payload.invitationCollected = !reg.invitationCollected;
    if (item === 'wristband') payload.wristbandCollected = !reg.wristbandCollected;
    
    recentlyUpdatedByMeId = reg.id;
    const response = await api.patch(`/registrations/${reg.id}/logistics`, payload);
    if (response.data.success) {
      setTimeout(() => { if (recentlyUpdatedByMeId === reg.id) recentlyUpdatedByMeId = null; }, 2500);
      // Update local state
      const updated = response.data.data.registration;
      const index = registrations.value.findIndex(r => r.id === reg.id);
      if (index !== -1) {
        registrations.value[index] = { ...registrations.value[index], ...updated };
      }
      toast.success(t('staff.logistics_status_updated', 'Logistics status updated'));
      }
  } catch (error) {
    recentlyUpdatedByMeId = null;
    console.error('Error toggling logistics:', error);
    toast.error(t('staff.failed_update_status', 'Failed to update status'));
  } finally {
    processingId.value = null;
  }
};

const collectAll = async (reg) => {
  processingId.value = reg.id;
  try {
    recentlyUpdatedByMeId = reg.id;
    const response = await api.patch(`/registrations/${reg.id}/logistics`, {
      invitationCollected: true,
      wristbandCollected: true
    });
    if (response.data.success) {
      setTimeout(() => { if (recentlyUpdatedByMeId === reg.id) recentlyUpdatedByMeId = null; }, 2500);
      const updated = response.data.data.registration;
      const index = registrations.value.findIndex(r => r.id === reg.id);
      if (index !== -1) {
        registrations.value[index] = { ...registrations.value[index], ...updated };
      }
      toast.success(t('staff.all_items_collected', 'All items marked as collected'));
      }
  } catch (error) {
    recentlyUpdatedByMeId = null;
    console.error('Error collecting all:', error);
    toast.error(t('staff.failed_update_status', 'Failed to update status'));
  } finally {
    processingId.value = null;
  }
};

const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const handleLogisticsSocketUpdate = (data) => {
  const index = registrations.value.findIndex(r => r.id === data.registrationId);
  if (index !== -1) {
    // Create a shallow copy and update specific fields
    registrations.value[index] = {
      ...registrations.value[index],
      invitationCollected: data.invitationCollected,
      wristbandCollected: data.wristbandCollected,
      collectionConfirmedAt: data.collectionConfirmedAt,
      collectionConfirmedBy: { fullName: data.confirmedBy }
    };

    // Only show live toast if updated by ANOTHER staff member (avoid double toast on self-click)
    if (recentlyUpdatedByMeId !== data.registrationId) {
      toast.info(t('staff.student_collection_updated', { name: data.studentName }, `Updated: ${data.studentName} collection state changed`), { 
        timeout: 2000,
        position: 'bottom-right'
      });
    }
  }
};

onMounted(() => {
  loadRegistrations();
  
  // Real-time synchronization
  if (authStore.user) {
    socketService.emit('ceremony:join', { 
      role: authStore.user.role, 
      name: authStore.user.fullName 
    });
  }

  socketService.on('logistics:updated', handleLogisticsSocketUpdate);
});

onUnmounted(() => {
  socketService.off('logistics:updated', handleLogisticsSocketUpdate);
});
</script>

<style scoped>
</style>
