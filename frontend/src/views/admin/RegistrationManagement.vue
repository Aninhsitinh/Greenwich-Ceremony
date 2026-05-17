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

        <!-- Bulk Actions Bar -->
        <div v-if="selectedIds.length > 0" class="px-6 py-3 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800 flex items-center justify-between flex-shrink-0 animate-fade-in animate-slide-down">
          <div class="flex items-center gap-3">
            <span class="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">{{ selectedIds.length }}</span>
            <span class="text-sm font-medium text-blue-900 dark:text-blue-300">registrations selected</span>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button @click="bulkApprove" class="btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm">
              <span class="material-symbols-outlined text-[16px]">check_circle</span>
              Approve
            </button>
            <button @click="bulkEmail" class="btn btn-sm bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700 text-blue-700 dark:text-blue-400 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors">
              <span class="material-symbols-outlined text-[16px]">mail</span>
              Email
            </button>
            <button @click="bulkExport" class="btn btn-sm bg-[#003087] hover:bg-[#0052CC] text-white py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm">
              <span class="material-symbols-outlined text-[16px]">download</span>
              Export
            </button>
          </div>
        </div>

        <!-- Registration List -->
        <div class="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
          <!-- Table Header for Select All -->
          <div v-if="filteredRegistrations.length > 0 && !loading" class="flex items-center gap-3 px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 sticky top-0 z-10">
            <input 
              type="checkbox" 
              :checked="isAllSelected"
              @change="toggleSelectAll"
              class="w-4 h-4 rounded border-gray-300 text-[#003087] focus:ring-[#003087] dark:border-gray-600 dark:bg-gray-700"
            />
            <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Select All</span>
          </div>

          <div v-if="loading" class="p-6 space-y-3">
            <div v-for="i in 5" :key="i" class="h-16 bg-gray-50 dark:bg-gray-800 rounded-xl animate-pulse"></div>
          </div>

          <div v-else-if="filteredRegistrations.length === 0" class="flex flex-col items-center justify-center h-64 text-gray-400">
            <span class="material-symbols-outlined text-6xl mb-3">inbox</span>
            <p class="font-semibold">No registrations found</p>
          </div>

          <div
            v-else
            v-for="reg in filteredRegistrations"
            :key="reg.id"
            :class="[
              'w-full flex items-center gap-3 px-5 py-3.5 text-left transition-all hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer',
              selectedReg?.id === reg.id
                ? 'bg-[#003087]/5 dark:bg-blue-900/20 border-l-4 border-[#003087] dark:border-blue-400'
                : selectedIds.includes(reg.id) ? 'bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-transparent' : 'border-l-4 border-transparent'
            ]"
            @click="selectReg(reg)"
          >
            <input 
              type="checkbox" 
              :value="reg.id"
              v-model="selectedIds"
              @click.stop
              class="w-4 h-4 rounded border-gray-300 text-[#003087] focus:ring-[#003087] dark:border-gray-600 dark:bg-gray-700 flex-shrink-0"
            />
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
          </div>
        </div>
      </div>

      <!-- ═══ RIGHT PANEL: Registration Detail ═══ -->
      <transition name="panel-slide">
        <RegistrationDetailPanel
          v-if="selectedReg"
          :reg="selectedReg"
          @close="selectedReg = null"
          @approve="approveRegistration"
          @reject="rejectRegistration"
        />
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
import { useAdminRegistrations } from '@/composables/admin/useAdminRegistrations';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import RegistrationDetailPanel from '@/components/admin/RegistrationDetailPanel.vue';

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

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
};

const {
  registrations,
  searchQuery,
  filterStatus,
  loading,
  selectedReg,
  selectedIds,
  filteredRegistrations,
  approvedCount,
  pendingCount,
  rejectedCount,
  selectReg,
  approveRegistration,
  rejectRegistration,
  isAllSelected,
  toggleSelectAll,
  bulkApprove,
  bulkEmail,
  bulkExport
} = useAdminRegistrations();
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

.panel-slide-enter-active { transition: all 0.3s cubic-bezier(0.32, 0.72, 0, 1); }
.panel-slide-leave-active { transition: all 0.2s ease; }
.panel-slide-enter-from { transform: translateX(24px); opacity: 0; }
.panel-slide-leave-to { transform: translateX(24px); opacity: 0; }
</style>
