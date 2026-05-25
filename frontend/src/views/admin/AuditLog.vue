<template>
  <ResponsiveLayout :navigation="navigation" :bottom-navigation="bottomNavigation" page-title="Audit Logs">
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Audit Logs</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Track and monitor staff and system actions.</p>
        </div>
      </div>

      <!-- Filters and Search -->
      <div class="glass-card p-4 border-transparent shadow-sm">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1 relative">
            <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search details or staff name..."
              class="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm dark:text-white"
            />
          </div>
          
          <div class="flex items-center gap-4 sm:w-auto w-full">
            <select
              v-model="filterAction"
              class="px-4 py-2 bg-gray-50 flex-1 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm dark:text-white"
            >
              <option value="">All Actions</option>
              <option value="TICKET_SCANNED">Ticket Scanned</option>
              <option value="GOWN_STATUS_UPDATED">Gown Updated</option>
              <option value="STUDENT_STATUS_TOGGLED">Status Toggled</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>

      <!-- Audit Logs Table -->
      <div v-else class="glass-card shadow-premium border-transparent overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm whitespace-nowrap hidden md:table">
            <thead class="bg-gray-50/50 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400 font-medium border-b border-gray-100 dark:border-gray-800/50">
              <tr>
                <th class="px-6 py-4">Timestamp</th>
                <th class="px-6 py-4">Action By</th>
                <th class="px-6 py-4">Action</th>
                <th class="px-6 py-4">Details</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-800/50">
              <tr v-if="logs.length === 0">
                <td colspan="4" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                  <span class="material-symbols-outlined text-4xl mb-2">history_toggle_off</span>
                  <p>No audit logs found matching your criteria</p>
                </td>
              </tr>
              <tr
                v-else
                v-for="log in logs"
                :key="log.id"
                class="table-row-hover hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <td class="px-6 py-4 text-gray-500 dark:text-gray-400 text-xs">
                  {{ formatDate(log.createdAt) }}
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div>
                      <p class="font-medium text-gray-900 dark:text-white">{{ log.user?.fullName || 'System' }}</p>
                      <p class="text-xs text-gray-500 dark:text-gray-400">{{ log.user?.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="px-2 py-1 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-bold uppercase tracking-wider">
                    {{ formatActionLabel(log.action) }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="text-gray-700 dark:text-gray-300 max-w-sm truncate" :title="log.details">
                     {{ log.details ? formatDetails(log.details) : 'N/A' }}
                  </div>
                  <div v-if="log.ipAddress" class="text-[10px] text-gray-400 mt-1">IP: {{ log.ipAddress }}</div>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Mobile Card List -->
          <div class="block md:hidden divide-y divide-gray-100 dark:divide-gray-800/50">
            <div v-if="logs.length === 0" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
              <span class="material-symbols-outlined text-4xl mb-2">history_toggle_off</span>
              <p>No audit logs found matching your criteria</p>
            </div>
            <div v-else v-for="log in logs" :key="log.id" class="p-4 space-y-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div class="flex items-center justify-between">
                <span class="px-2 py-1 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
                  {{ formatActionLabel(log.action) }}
                </span>
                <span class="text-gray-500 dark:text-gray-400 text-[10px]">{{ formatDate(log.createdAt) }}</span>
              </div>
              
              <div class="space-y-1">
                <p class="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Action By</p>
                <div class="flex items-baseline justify-between text-xs">
                  <span class="text-gray-900 dark:text-white font-medium">{{ log.user?.fullName || 'System' }}</span>
                  <span class="text-gray-500 dark:text-gray-400 truncate max-w-[180px]">{{ log.user?.email }}</span>
                </div>
              </div>

              <div class="pt-2 border-t border-gray-100 dark:border-gray-800/50 space-y-1">
                <p class="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Details</p>
                <p class="text-xs text-gray-700 dark:text-gray-300 break-words line-clamp-3" :title="log.details">
                  {{ log.details ? formatDetails(log.details) : 'N/A' }}
                </p>
                <div v-if="log.ipAddress" class="text-[9px] text-gray-400 mt-1">IP: {{ log.ipAddress }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Pagination -->
        <div v-if="pagination.totalItems > 0" class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <p class="text-sm text-gray-600 dark:text-gray-400">
            Showing <span class="font-medium text-gray-900 dark:text-white">{{ logs.length }}</span> of
            <span class="font-medium text-gray-900 dark:text-white">{{ pagination.totalItems }}</span> logs
          </p>
          <div class="flex items-center gap-2">
            <button
              @click="loadPage(pagination.current - 1)"
              :disabled="pagination.current === 1"
              class="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm hover:shadow text-gray-600 dark:text-gray-300"
            >
              <span class="material-symbols-outlined text-sm">chevron_left</span>
            </button>
            <button
              @click="loadPage(pagination.current + 1)"
              :disabled="pagination.current >= pagination.total"
              class="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm hover:shadow text-gray-600 dark:text-gray-300"
            >
              <span class="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import { formatDate } from '@/utils/helpers';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const navigation = [
  { label: 'Accounts', path: '/admin/users', icon: 'manage_accounts' },
  { label: 'Students', path: '/admin/students', icon: 'group' },
  { label: 'Registrations', path: '/admin/registrations', icon: 'how_to_reg' },
  { label: 'Tickets', path: '/admin/tickets', icon: 'confirmation_number' },
  { label: 'Seats', path: '/admin/seats', icon: 'event_seat' },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: 'policy' },
  { label: 'Posts', path: '/admin/posts', icon: 'article' },
  { label: 'Settings', path: '/admin/settings', icon: 'settings' },
];

const bottomNavigation = [
  { label: 'Accounts', path: '/admin/users', icon: 'manage_accounts' },
  { label: 'Students', path: '/admin/students', icon: 'group' },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: 'policy' },
  { label: 'Settings', path: '/admin/settings', icon: 'settings' },
];

const toast = useToast();

const logs = ref([]);
const loading = ref(true);
const searchQuery = ref('');
const filterAction = ref('');

const pagination = ref({
  current: 1,
  total: 1,
  count: 0,
  totalItems: 0
});

const formatActionLabel = (actionStr) => {
  if (!actionStr) return '';
  return actionStr.replace(/_/g, ' ');
};

const formatDetails = (detailsStr) => {
    try {
        const obj = JSON.parse(detailsStr);
        return Object.entries(obj).map(([k, v]) => `${k}: ${v}`).join(', ');
    } catch {
        return detailsStr;
    }
}

const loadLogs = async (page = 1) => {
  loading.value = true;
  try {
    const params = {
      page,
      limit: 50
    };
    
    if (searchQuery.value) params.search = searchQuery.value;
    if (filterAction.value) params.action = filterAction.value;

    const response = await api.get('/admin/audit-logs', { params });
    if (response.data.success) {
      logs.value = response.data.data.logs;
      pagination.value = response.data.data.pagination;
    }
  } catch (error) {
    console.error('Error loading audit logs:', error);
    toast.error('Failed to load audit logs');
  } finally {
    loading.value = false;
  }
};

const loadPage = (page) => {
  if (page >= 1 && page <= pagination.value.total) {
    loadLogs(page);
  }
};

import { useDebounceFn } from '@vueuse/core';

const debouncedLoadLogs = useDebounceFn(() => {
  loadLogs(1);
}, 500);

watch([searchQuery, filterAction], () => {
  debouncedLoadLogs();
});

onMounted(() => {
  loadLogs();
});
</script>
