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
        <div class="flex items-center justify-between mb-8">
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('staff.all_gown_collections', 'All Gown Collections') }}</h2>
          <span class="px-4 py-2 bg-blue-100/50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-[#003087] dark:text-blue-300 rounded-full text-sm font-black uppercase tracking-widest shadow-sm">
            {{ gownCollections.length }} {{ $t('staff.records', 'records') }}
          </span>
        </div>

        <div v-if="loading" class="text-center py-16">
          <div class="inline-block w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mb-4"></div>
          <p class="text-gray-500 font-medium">{{ $t('staff.loading_gown_collections', 'Loading gown collections...') }}</p>
        </div>

        <div v-else-if="gownCollections.length === 0" class="text-center py-16">
          <span class="material-symbols-outlined text-8xl text-gray-300 mb-4">checkroom</span>
          <p class="text-gray-500 font-medium text-lg">{{ $t('staff.no_gown_collections', 'No gown collections found') }}</p>
        </div>

        <div v-else class="space-y-4">
          <div 
            v-for="gc in gownCollections" 
            :key="gc.id"
            class="group relative overflow-hidden rounded-[2rem] bg-white/40 dark:bg-white/[0.02] backdrop-blur-sm p-6 border border-gray-200/50 dark:border-white/5 hover:border-[#003087]/50 dark:hover:border-[#0052CC]/50 transition-all duration-300 cursor-pointer flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 shadow-sm hover:shadow-lg dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
          >
            <!-- Student Info -->
            <div class="flex items-start gap-4 flex-1 min-w-0">
              <div class="w-14 h-14 md:w-16 md:h-16 rounded-[1.25rem] bg-gradient-to-br from-[#003087] to-[#0052CC] flex items-center justify-center text-white font-black text-lg md:text-xl flex-shrink-0 group-hover:scale-110 transition-transform shadow-[0_8px_20px_rgba(0,48,135,0.3)]">
                {{ getInitials(gc.userId?.fullName) }}
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="font-black text-lg text-gray-900 dark:text-white truncate">{{ gc.userId?.fullName || 'N/A' }}</h3>
                <p class="text-sm text-gray-600 dark:text-gray-400 font-mono">{{ gc.userId?.studentId || 'N/A' }}</p>
                <div class="flex items-center gap-4 mt-2">
                  <span class="text-xs text-gray-500 font-bold uppercase tracking-wider">{{ $t('staff.size', 'Size:') }}</span>
                  <span class="px-3 py-1 bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-lg font-black text-xs md:text-sm">
                    {{ gc.size }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Status & Actions -->
            <div class="flex flex-row md:flex-col items-center justify-between w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t border-gray-200 dark:border-gray-700 md:border-t-0 gap-4">
              <!-- Status Display -->
              <div class="text-left md:text-right flex-1 md:flex-none">
                <span 
                  :class="[
                    'px-3 py-1.5 md:px-4 md:py-2 rounded-xl font-bold text-xs md:text-sm inline-block',
                    getStatusClass(gc.status)
                  ]"
                >
                  {{ getStatusLabel(gc.status) }}
                </span>
                <p v-if="gc.collectionDate" class="text-[10px] md:text-xs text-gray-500 mt-2">
                  {{ new Date(gc.collectionDate).toLocaleDateString('en-GB') }}
                </p>
                <p v-else-if="gc.scheduledDate" class="text-[10px] md:text-xs text-gray-500 mt-2">
                  {{ $t('staff.due', 'Due:') }} {{ new Date(gc.scheduledDate).toLocaleDateString('en-GB') }}
                </p>
              </div>

              <!-- Status Change Button -->
              <button
                @click.stop="changeStatus(gc)"
                class="px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-[1.25rem] font-black hover:shadow-[0_10px_20px_rgba(0,48,135,0.4)] transition-all transform hover:-translate-y-1 hover:brightness-110 flex items-center justify-center gap-2 text-xs md:text-base flex-shrink-0"
              >
                <span class="material-symbols-outlined text-[20px] md:text-[24px]">sync</span>
                <span class="hidden md:inline">{{ $t('staff.change_status', 'Change Status') }}</span>
                <span class="md:hidden">{{ $t('staff.update', 'Update') }}</span>
              </button>
            </div>
            
            <!-- Absolute Notes for Desktop, Inline for Mobile -->
            <div v-if="gc.notes" class="md:absolute top-4 right-4 md:opacity-0 group-hover:opacity-100 transition-opacity mt-4 md:mt-0 p-3 bg-white/90 backdrop-blur dark:bg-gray-800/90 rounded-lg border border-gray-100 dark:border-gray-600 shadow-sm z-10 w-full md:w-64">
              <p class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">{{ $t('staff.notes', 'Notes') }}</p>
              <p class="text-xs text-gray-700 dark:text-gray-300 italic">"{{ gc.notes }}"</p>
            </div>
          </div>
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
          
          <div class="space-y-3 mb-6">
            <button
              v-for="status in statusOptions"
              :key="status.value"
              @click="updateStatus(status.value)"
              :class="[
                'w-full px-6 py-4 rounded-xl font-bold text-left transition-all hover:scale-105',
                status.class
              ]"
            >
              <div class="flex items-center justify-between">
                <span>{{ status.label }}</span>
                <span class="material-symbols-outlined">{{ status.icon }}</span>
              </div>
            </button>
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
  loadGownCollectionData, getInitials, getStatusClass, getStatusLabel,
  changeStatus, updateStatus
} = useStaffGownCollection();

onMounted(() => {
  loadGownCollectionData();
});

onActivated(() => {
  loadGownCollectionData();
});
</script>
