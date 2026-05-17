<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Quick Actions -->
      <div class="lg:col-span-1">
        <div class="glass-card p-6 border-transparent h-full bg-white dark:bg-black shadow-sm">
          <h2 class="text-lg font-bold text-black dark:text-white mb-6 flex items-center gap-2">
            <span class="material-symbols-outlined text-black dark:text-white">bolt</span>
            {{ $t('student.quick_actions') }}
          </h2>
          <div class="space-y-3">
            <router-link
              v-for="action in quickActions"
              :key="action.path"
              :to="action.path"
              class="block group"
            >
              <div class="flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-300 press-feedback"
                :class="action.variant === 'primary' 
                  ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                  : 'glass-card border-transparent hover:border-primary/30 text-gray-900 dark:text-white'"
              >
                <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  :class="action.variant === 'primary' ? 'bg-white/20' : 'bg-gray-50 dark:bg-white/5'"
                >
                  <span class="material-symbols-outlined text-xl" 
                    :class="action.variant === 'primary' ? 'text-white' : 'text-black dark:text-white'"
                  >
                    {{ action.icon }}
                  </span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-bold text-sm truncate">
                    {{ action.label }}
                  </p>
                  <p class="text-xs opacity-70 truncate">
                    {{ action.description || 'Click to open' }}
                  </p>
                </div>
                <span class="material-symbols-outlined text-sm opacity-50 group-hover:translate-x-1 transition-transform flex-shrink-0">
                  arrow_forward
                </span>
              </div>
            </router-link>
          </div>
        </div>
      </div>

      <!-- Recent Activity Feed -->
      <div class="lg:col-span-2">
        <div class="glass-card p-6 border-transparent h-full bg-white dark:bg-black shadow-sm">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-bold text-black dark:text-white flex items-center gap-2">
              <span class="material-symbols-outlined text-black dark:text-white">schedule</span>
              Recent Activity
            </h2>
            <button class="text-sm text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white font-medium underline">View All</button>
          </div>
          
          <div class="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
            <template v-if="loading">
              <div v-for="i in 5" :key="i" class="flex items-start gap-4 p-4 rounded-lg border border-gray-100 dark:border-gray-700/50">
                 <SkeletonLoader width="40px" height="40px" />
                 <div class="flex-1 space-y-2">
                   <SkeletonLoader width="40%" height="16px" />
                   <SkeletonLoader width="70%" height="12px" />
                 </div>
              </div>
            </template>
            <template v-else>
              <div 
                v-for="activity in recentActivity" 
                :key="activity.id"
                class="flex items-start gap-4 p-4 rounded-lg border border-gray-50 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
              >
                <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-white" :class="activity.iconBgClass">
                  <span class="material-symbols-outlined text-lg">{{ activity.icon }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-black dark:text-white text-sm">{{ activity.title }}</p>
                  <p class="text-xs text-gray-500 truncate mt-0.5">{{ activity.description }}</p>
                  <p class="text-[10px] text-gray-400 mt-1">{{ activity.time }}</p>
                </div>
                <span class="px-2 py-1 rounded text-[10px] font-bold flex-shrink-0" :class="activity.badge.class">
                  {{ activity.badge.text }}
                </span>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Scan Stats -->
    <div v-if="scanStats.total > 0" class="bg-black dark:bg-white rounded-lg p-6 shadow-sm text-white dark:text-black">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-bold mb-4">Today's Scan Statistics</h3>
          <div class="flex items-center gap-8">
            <div>
              <p class="text-3xl font-black">{{ scanStats.valid }}</p>
              <p class="text-xs opacity-70 uppercase tracking-wider font-semibold">Valid</p>
            </div>
            <div>
              <p class="text-3xl font-black">{{ scanStats.invalid }}</p>
              <p class="text-xs opacity-70 uppercase tracking-wider font-semibold">Invalid</p>
            </div>
            <div class="w-px h-10 bg-white/20 dark:bg-black/10"></div>
            <div>
              <p class="text-3xl font-black">{{ scanStats.total }}</p>
              <p class="text-xs opacity-70 uppercase tracking-wider font-semibold">Total</p>
            </div>
          </div>
        </div>
        <div class="hidden lg:block relative">
           <div class="flex items-center gap-2 neon-glow-info px-4 py-2 rounded-xl">
              <span class="text-4xl font-bold">{{ Math.round((scanStats.valid / scanStats.total) * 100) }}%</span>
              <span class="text-sm font-medium opacity-70">Success Rate</span>
           </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import SkeletonLoader from '@/components/common/SkeletonLoader.vue';

defineProps({
  loading: {
    type: Boolean,
    required: true
  },
  quickActions: {
    type: Array,
    required: true
  },
  recentActivity: {
    type: Array,
    required: true
  },
  scanStats: {
    type: Object,
    required: true
  }
});
</script>
