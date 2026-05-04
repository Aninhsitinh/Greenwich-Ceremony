<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('admin.registration_management')"
  >
    <div class="flex h-full overflow-hidden">

      <!-- ═══ LEFT PANEL: Registration List ═══ -->
      <div
        :class="[
          'flex flex-col h-full overflow-hidden transition-all duration-300',
          selectedReg ? 'hidden lg:flex lg:w-1/2 xl:w-[55%] border-r border-gray-200 dark:border-gray-700' : 'flex w-full'
        ]"
      >
        <!-- Header & Stats -->
        <div class="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/20 flex-shrink-0">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">Registration Management</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Review and manage student ceremony registrations</p>

          <!-- Stats -->
          <div class="grid grid-cols-4 gap-3 mb-4">
            <div class="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3">
              <p class="text-xl font-black text-emerald-700 dark:text-emerald-400">{{ approvedCount }}</p>
              <p class="text-[10px] font-semibold text-emerald-600/70 uppercase tracking-wide">Approved</p>
            </div>
            <div class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3">
              <p class="text-xl font-black text-amber-700 dark:text-amber-400">{{ pendingCount }}</p>
              <p class="text-[10px] font-semibold text-amber-600/70 uppercase tracking-wide">Pending</p>
            </div>
            <div class="bg-red-50 dark:bg-red-900/20 rounded-xl p-3">
              <p class="text-xl font-black text-red-700 dark:text-red-400">{{ rejectedCount }}</p>
              <p class="text-[10px] font-semibold text-red-600/70 uppercase tracking-wide">Cancelled</p>
            </div>
            <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-xl p-3 text-white">
              <p class="text-xl font-black">{{ registrations.length }}</p>
              <p class="text-[10px] font-semibold text-white/70 uppercase tracking-wide">Total</p>
            </div>
          </div>

          <!-- Filters -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-2 relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#003087] dark:text-blue-400 text-xl">search</span>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search student..."
                class="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] text-sm dark:text-white transition-all"
              />
            </div>
            <select
              v-model="filterStatus"
              class="px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 text-sm dark:text-white"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <!-- Registration List -->
        <div class="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
          <div v-if="loading" class="p-6 space-y-3">
            <div v-for="i in 5" :key="i" class="h-16 bg-gray-50 dark:bg-gray-800 rounded-xl animate-pulse"></div>
          </div>

          <div v-else-if="filteredRegistrations.length === 0" class="flex flex-col items-center justify-center h-64 text-gray-400">
            <span class="material-symbols-outlined text-6xl mb-3">inbox</span>
            <p class="font-semibold">No registrations found</p>
          </div>

          <button
            v-for="reg in filteredRegistrations"
            :key="reg.id"
            @click="selectReg(reg)"
            :class="[
              'w-full flex items-center gap-3 px-5 py-3.5 text-left transition-all hover:bg-gray-50 dark:hover:bg-gray-800/60',
              selectedReg?.id === reg.id
                ? 'bg-[#003087]/5 dark:bg-blue-900/20 border-l-4 border-[#003087] dark:border-blue-400'
                : 'border-l-4 border-transparent'
            ]"
          >
            <div class="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-sm"
              style="background: linear-gradient(135deg, #003087, #0052CC)">
              {{ reg.user?.fullName?.charAt(0) || 'S' }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-gray-900 dark:text-white text-sm truncate">{{ reg.user?.fullName || 'Unknown' }}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ reg.user?.studentId }} · {{ formatDate(reg.createdAt) }}</p>
            </div>
            <span :class="[
              'text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0',
              reg.registrationStatus === 'confirmed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
              reg.registrationStatus === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
              'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
            ]">
              {{ reg.registrationStatus }}
            </span>
          </button>
        </div>
      </div>

      <!-- ═══ RIGHT PANEL: Registration Detail ═══ -->
      <transition name="panel-slide">
        <div v-if="selectedReg" class="flex flex-col w-full lg:flex-1 h-full overflow-hidden bg-white dark:bg-gray-900">

          <!-- Panel Header -->
          <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 flex-shrink-0">
            <button @click="selectedReg = null" class="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors">
              <span class="material-symbols-outlined">arrow_back</span>
            </button>
            <h2 class="font-bold text-gray-900 dark:text-white text-lg flex-1">Registration Detail</h2>
            <button @click="selectedReg = null" class="hidden lg:flex p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Panel Content -->
          <div class="flex-1 overflow-y-auto p-6 space-y-5">

            <!-- Student Profile -->
            <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-2xl p-5 text-white shadow-navy">
              <div class="flex items-center gap-4 mb-3">
                <div class="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white font-black text-xl">
                  {{ selectedReg.user?.fullName?.charAt(0) || 'S' }}
                </div>
                <div>
                  <h3 class="text-lg font-black">{{ selectedReg.user?.fullName }}</h3>
                  <p class="text-white/70 text-sm">{{ selectedReg.user?.studentId }}</p>
                  <p class="text-white/70 text-xs">{{ selectedReg.user?.email }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2 mt-1">
                <span :class="[
                  'text-xs font-bold px-3 py-1.5 rounded-full',
                  selectedReg.registrationStatus === 'confirmed' ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40' :
                  selectedReg.registrationStatus === 'cancelled' ? 'bg-red-500/20 text-red-200 ring-1 ring-red-400/40' :
                  'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                ]">
                  {{ selectedReg.registrationStatus?.toUpperCase() }}
                </span>
              </div>
            </div>

            <!-- Registration Details -->
            <div class="grid grid-cols-2 gap-3">
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Major</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ selectedReg.user?.major || 'N/A' }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Gown Size</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ selectedReg.gownSize || 'N/A' }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Guest Count</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ selectedReg.guestCount ?? 'N/A' }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Registered On</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ formatDate(selectedReg.createdAt) }}</p>
              </div>
            </div>

            <!-- Special requirements -->
            <div v-if="selectedReg.specialRequirements" class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
              <p class="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-1">Special Requirements</p>
              <p class="text-sm text-amber-800 dark:text-amber-300">{{ selectedReg.specialRequirements }}</p>
            </div>

            <!-- Action Buttons -->
            <div v-if="selectedReg.registrationStatus === 'pending'" class="grid grid-cols-2 gap-3">
              <button
                @click="approveRegistration(selectedReg)"
                class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors shadow-md"
              >
                <span class="material-symbols-outlined text-lg">check_circle</span>
                Approve
              </button>
              <button
                @click="rejectRegistration(selectedReg)"
                class="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#C8102E] text-white font-bold text-sm hover:bg-red-700 transition-colors shadow-md"
              >
                <span class="material-symbols-outlined text-lg">cancel</span>
                Reject
              </button>
            </div>

            <div v-else class="py-3 px-4 rounded-xl text-center text-sm font-semibold"
              :class="selectedReg.registrationStatus === 'confirmed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'">
              Registration is {{ selectedReg.registrationStatus }}
            </div>
          </div>
        </div>
      </transition>

      <!-- Empty right panel hint -->
      <div v-if="!selectedReg" class="hidden lg:flex flex-1 items-center justify-center bg-gray-50/50 dark:bg-gray-900/20 border-l border-gray-100 dark:border-gray-800">
        <div class="text-center text-gray-400 dark:text-gray-600">
          <span class="material-symbols-outlined text-6xl mb-3 block">how_to_reg</span>
          <p class="font-semibold text-sm">Select a registration to view details</p>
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
  { path: '/admin/settings', icon: 'settings', label: 'System Settings' }
];

const bottomNavigation = [
  { path: '/admin', icon: 'home', label: 'Home' },
  { path: '/admin/students', icon: 'group', label: 'Students' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Register' },
  { path: '/admin/settings', icon: 'settings', label: 'Settings' }
];

const registrations = ref([]);
const searchQuery = ref('');
const filterStatus = ref('');
const sortBy = ref('date');
const loading = ref(false);
const selectedReg = ref(null);

const filteredRegistrations = computed(() => {
  let result = registrations.value;
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(r =>
      r.user?.fullName?.toLowerCase().includes(query) ||
      r.user?.studentId?.toLowerCase().includes(query) ||
      r.user?.email?.toLowerCase().includes(query)
    );
  }
  if (filterStatus.value) {
    result = result.filter(r => r.registrationStatus === filterStatus.value);
  }
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return result;
});

const approvedCount = computed(() => registrations.value.filter(r => r.registrationStatus === 'confirmed').length);
const pendingCount = computed(() => registrations.value.filter(r => r.registrationStatus === 'pending').length);
const rejectedCount = computed(() => registrations.value.filter(r => r.registrationStatus === 'cancelled').length);

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
};

const selectReg = (reg) => {
  selectedReg.value = selectedReg.value?.id === reg.id ? null : reg;
};

const fetchRegistrations = async () => {
  try {
    loading.value = true;
    const response = await api.get('/registrations');
    registrations.value = response.data.data?.registrations || [];
  } catch (error) {
    console.error('Error fetching registrations:', error);
    registrations.value = [];
  } finally {
    loading.value = false;
  }
};

const approveRegistration = async (registration) => {
  try {
    await api.patch(`/registrations/${registration.id}/status`, { status: 'confirmed' });
    registration.registrationStatus = 'confirmed';
    if (selectedReg.value?.id === registration.id) selectedReg.value = { ...registration };
  } catch (error) {
    console.error('Error approving registration:', error);
    alert('Failed to approve: ' + (error.response?.data?.message || error.message));
  }
};

const rejectRegistration = async (registration) => {
  if (!confirm('Are you sure you want to cancel this registration?')) return;
  try {
    await api.delete(`/registrations/${registration.id}`);
    registration.registrationStatus = 'cancelled';
    if (selectedReg.value?.id === registration.id) selectedReg.value = { ...registration };
  } catch (error) {
    console.error('Error cancelling registration:', error);
    alert('Failed to cancel: ' + (error.response?.data?.message || error.message));
  }
};

onMounted(() => { fetchRegistrations(); });
</script>

<style scoped>
.panel-slide-enter-active { transition: all 0.3s cubic-bezier(0.32, 0.72, 0, 1); }
.panel-slide-leave-active { transition: all 0.2s ease; }
.panel-slide-enter-from { transform: translateX(24px); opacity: 0; }
.panel-slide-leave-to { transform: translateX(24px); opacity: 0; }
</style>
