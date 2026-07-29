<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.gown_collection')"
  >
  <div class="min-h-screen bg-transparent pb-10">
    <!-- Main Content Flow -->
    <div class="w-full max-w-7xl mx-auto px-4 py-8 space-y-10">
      <!-- Ultra Modern Hero -->
      <div class="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-[#003087] via-blue-700 to-indigo-800 p-6 sm:p-8 lg:p-10 shadow-2xl border border-white/10">
        <div class="absolute inset-0">
          <div class="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div class="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" style="animation-delay: 1s;"></div>
        </div>
        
        <div class="relative z-10">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border-2 border-white/30">
              <span class="material-symbols-outlined text-4xl text-white">checkroom</span>
            </div>
            <div>
              <p class="text-white/80 text-sm font-semibold uppercase tracking-wider">{{ $t('staff.gown_management', 'Gown Management') }}</p>
              <h1 class="text-2xl sm:text-4xl font-black text-white">{{ $t('staff.collection_center', 'Collection Center') }}</h1>
            </div>
          </div>
          <p class="text-white/90 text-sm sm:text-lg max-w-2xl">{{ $t('staff.gown_desc', 'Track and manage graduation gown distribution efficiently') }}</p>
        </div>
      </div>

      <!-- Animated Stats -->
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div 
          v-for="(stat, index) in statCards"
          :key="index"
          class="group relative overflow-hidden rounded-3xl bg-white/60 dark:bg-white/[0.03] backdrop-blur-xl p-6 border border-gray-200/50 dark:border-white/5 shadow-sm hover:shadow-xl dark:shadow-none transition-all duration-500 transform hover:-translate-y-2 cursor-pointer"
        >
          <div :class="`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${stat.gradient}`"></div>
          <div class="relative z-10">
            <div :class="`w-14 h-14 rounded-xl ${stat.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`">
              <span :class="`material-symbols-outlined text-3xl ${stat.color}`">{{ stat.icon }}</span>
            </div>
            <p class="text-3xl font-black text-gray-900 dark:text-white mb-1 group-hover:text-white transition-colors">{{ stat.value }}</p>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-400 group-hover:text-white/80 transition-colors">{{ stat.label }}</p>
          </div>
        </div>
      </div>

      <!-- Size Distribution Visualization -->
      <div v-if="statistics?.sizeDistribution?.length" class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-xl rounded-[2rem] p-8 border border-gray-200/50 dark:border-white/5 shadow-sm overflow-x-auto">
        <h2 class="text-xl font-black text-gray-900 dark:text-white mb-8 flex items-center gap-2">
          <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">bar_chart</span>
          {{ $t('staff.size_distribution_analytics', 'Size Distribution Analytics') }}
        </h2>
        <div class="flex gap-4 min-w-[600px] justify-between pb-4">
          <div 
            v-for="size in statistics.sizeDistribution" 
            :key="size.id"
            class="text-center group cursor-pointer flex-1"
          >
            <div class="mb-3 relative">
              <div 
                class="mx-auto rounded-t-xl overflow-hidden transition-all duration-500 hover:scale-105"
                :style="{ 
                  height: `${Math.max((size.total / Math.max(...statistics.sizeDistribution.map(s => s.total))) * 150, 20)}px`,
                  width: '60px'
                }"
              >
                <div class="relative h-full bg-gradient-to-t from-[#003087] to-[#0052CC] shadow-[inset_0_2px_10px_rgba(255,255,255,0.2)]">
                  <div 
                    class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-emerald-500 to-teal-400 transition-all duration-700"
                    :style="{ height: `${(size.collected / size.total) * 100}%` }"
                  ></div>
                  <div class="absolute inset-0 flex items-center justify-center">
                    <span class="text-white font-bold text-sm">{{ size.total }}</span>
                  </div>
                </div>
              </div>
            </div>
            <p class="font-black text-gray-900 dark:text-white text-lg">{{ size.id }}</p>
            <p class="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-1">{{ size.collected }} {{ $t('staff.collected_lowercase', 'collected') }}</p>
            <p class="text-xs text-gray-500 mt-1">{{ size.pending }} {{ $t('staff.pending_lowercase', 'pending') }}</p>
          </div>
        </div>
        <div class="flex items-center justify-center gap-8 mt-4 border-t border-gray-100 dark:border-gray-700 pt-4">
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 rounded bg-gradient-to-br from-[#003087] to-[#0052CC]"></div>
            <span class="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-widest">{{ $t('staff.total', 'Total') }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 rounded bg-gradient-to-br from-emerald-500 to-teal-400"></div>
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ $t('staff.collected_capital', 'Collected') }}</span>
          </div>
        </div>
      </div>

      <!-- Gown Collection List -->
      <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2.5rem] p-8 border border-gray-200/50 dark:border-white/5 shadow-sm">
        <div class="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('staff.all_gown_collections', 'All Gown Collections') }}</h2>
          <div class="flex items-center gap-4 w-full md:w-auto">
            <div class="relative w-full md:w-80">
              <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
              <input 
                v-model="searchQuery" 
                type="text" 
                :placeholder="$t('staff.search_student', 'Search student...')"
                class="w-full bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl py-2 pl-11 pr-4 focus:ring-2 focus:ring-[#003087] dark:focus:ring-blue-500 focus:border-transparent outline-none transition-all dark:text-white text-sm"
              >
            </div>
            <span class="px-4 py-2 bg-blue-100/50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-[#003087] dark:text-blue-300 rounded-full text-sm font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
              {{ filteredGownCollections.length }} {{ $t('staff.records', 'records') }}
            </span>
          </div>
        </div>

        <div v-if="loading" class="text-center py-16">
          <div class="inline-block w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mb-4"></div>
          <p class="text-gray-500 font-medium">{{ $t('staff.loading_gown_collections', 'Loading gown collections...') }}</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr class="border-b border-gray-200/50 dark:border-gray-700/50 text-sm">
                <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">{{ $t('staff.student', 'Student') }}</th>
                <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">
                  <div class="flex flex-col gap-1">
                    <span>{{ $t('staff.size', 'Size') }}</span>
                    <select v-model="filterSize" class="mt-1 bg-transparent border-b border-gray-300 dark:border-gray-600 outline-none text-xs font-semibold text-gray-900 dark:text-white w-full cursor-pointer focus:border-[#003087]">
                      <option value="" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('common.all', 'All') }}</option>
                      <option v-for="size in gownSizes" :key="size.id" :value="size.id" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ size.name }}</option>
                    </select>
                  </div>
                </th>
                <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">
                  <div class="flex flex-col gap-1">
                    <span>{{ $t('staff.status', 'Status') }}</span>
                    <select v-model="filterStatus" class="mt-1 bg-transparent border-b border-gray-300 dark:border-gray-600 outline-none text-xs font-semibold text-gray-900 dark:text-white w-full cursor-pointer focus:border-[#003087]">
                      <option value="" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('common.all', 'All') }}</option>
                      <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ opt.label }}</option>
                    </select>
                  </div>
                </th>
                <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider text-right">{{ $t('common.actions', 'Actions') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100/50 dark:divide-gray-800/30">
              <tr v-if="filteredGownCollections.length === 0">
                <td colspan="4" class="text-center py-16">
                  <span class="material-symbols-outlined text-8xl text-gray-300 mb-4">checkroom</span>
                  <p class="text-gray-500 font-medium text-lg">{{ $t('staff.no_gown_collections', 'No gown collections found') }}</p>
                </td>
              </tr>
              <template v-else>
                <tr
                  v-for="gc in filteredGownCollections" 
                  :key="gc.id"
                  class="group hover:bg-white/50 dark:hover:bg-white/[0.02] transition-colors relative"
                >
                <td class="py-4 px-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003087] to-[#0052CC] flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0 group-hover:scale-110 transition-transform">
                      {{ getInitials(gc.userId?.fullName) }}
                    </div>
                    <div>
                      <h3 class="font-bold text-sm text-gray-900 dark:text-white" :title="gc.userId?.fullName">{{ gc.userId?.fullName || 'N/A' }}</h3>
                      <p class="text-xs text-gray-500 font-mono">{{ gc.userId?.studentId || 'N/A' }}</p>
                    </div>
                  </div>
                </td>
                <td class="py-4 px-4">
                  <span class="px-3 py-1 bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-lg font-black text-xs">
                    {{ getSizeName(gc.size) }}
                  </span>
                </td>
                <td class="py-4 px-4">
                  <span 
                    :class="[
                      'px-2.5 py-1 rounded-lg font-bold text-xs inline-block',
                      getStatusClass(gc.status)
                    ]"
                  >
                    {{ getStatusLabel(gc.status) }}
                  </span>
                  <p v-if="gc.collectionDate" class="text-[10px] text-gray-500 mt-1">
                    {{ new Date(gc.collectionDate).toLocaleDateString('en-GB') }}
                  </p>
                  <p v-else-if="gc.scheduledDate" class="text-[10px] text-gray-500 mt-1">
                    {{ $t('staff.due', 'Due:') }} {{ new Date(gc.scheduledDate).toLocaleDateString('en-GB') }}
                  </p>
                </td>
                <td class="py-4 px-4 text-right relative">
                  <button
                    @click.stop="changeStatus(gc)"
                    class="px-3 py-1.5 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-lg font-bold shadow-sm hover:shadow-md transition-all transform hover:-translate-y-0.5 flex items-center gap-1 text-xs ml-auto"
                  >
                    <span class="material-symbols-outlined text-[16px]">sync</span>
                    {{ $t('staff.change_status', 'Change Status') }}
                  </button>

                  <div v-if="gc.notes" class="absolute right-full top-1/2 -translate-y-1/2 mr-4 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity p-3 bg-white/95 backdrop-blur dark:bg-gray-800/95 rounded-lg border border-gray-200 dark:border-gray-700 shadow-xl z-50 w-64 text-left">
                    <p class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{{ $t('staff.notes', 'Notes') }}</p>
                    <p class="text-xs text-gray-700 dark:text-gray-300 italic whitespace-normal">"{{ gc.notes }}"</p>
                  </div>
                </td>
              </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Status Change Modal -->
      <div 
        v-if="showStatusModal"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        @click.self="showStatusModal = false"
      >
        <div class="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-md w-full shadow-2xl">
          <h3 class="text-2xl font-black text-gray-900 dark:text-white mb-6">{{ $t('staff.change_gown_status', 'Change Gown Status') }}</h3>
          
          <!-- Checklist -->
          <div class="space-y-4 mb-6">
            <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
              <p class="text-sm font-bold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">
                <span class="material-symbols-outlined text-blue-500">fact_check</span>
                {{ selectedGownCollection?.status === 'collected' ? 'Verify returned items' : 'Verify items to collect' }}
              </p>
              <div class="space-y-2">
                <label v-for="item in gownItems" :key="item.id" class="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <input type="checkbox" v-model="checkedItems[item.id]" class="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-900 dark:border-gray-600">
                  <span class="text-gray-700 dark:text-gray-300 font-medium select-none">{{ item.name }}</span>
                </label>
              </div>
            </div>
            
            <button
              v-if="selectedGownCollection?.status !== 'collected' && selectedGownCollection?.status !== 'returned'"
              @click="updateStatus('collected')"
              :disabled="!allItemsChecked"
              class="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-bold hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <span class="material-symbols-outlined">check_circle</span>
              Confirm Collection
            </button>

            <button
              v-else-if="selectedGownCollection?.status === 'collected'"
              @click="updateStatus('returned')"
              :disabled="!allItemsChecked"
              class="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-xl font-bold hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <span class="material-symbols-outlined">assignment_return</span>
              Confirm Return
            </button>
            
            <div v-else-if="selectedGownCollection?.status === 'returned'" class="text-center p-3 text-purple-600 font-bold bg-purple-50 rounded-xl border border-purple-100">
              Items already returned
            </div>
          </div>

          <button
            @click="showStatusModal = false"
            class="w-full px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
          >
            {{ $t('common.cancel', 'Cancel') }}
          </button>
        </div>
      </div>
    </div>
  </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onActivated } from 'vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import { useStaffGownCollection } from '@/composables/staff/useStaffGownCollection';

const {
  navigation, bottomNavigation,
  loading, gownCollections, statistics,
  showStatusModal, selectedGownCollection,
  statusOptions, statCards,
  searchQuery, filterStatus, filterSize, filteredGownCollections,
  loadGownCollectionData, getInitials, getStatusClass, getStatusLabel, getSizeName,
  changeStatus, updateStatus,
  gownItems, gownSizes, checkedItems, allItemsChecked
} = useStaffGownCollection();

onMounted(() => {
  loadGownCollectionData();
});

onActivated(() => {
  loadGownCollectionData();
});
</script>
