<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <template v-if="loading">
      <div v-for="i in 4" :key="i" class="glass-card p-6 h-40 flex flex-col justify-between border-transparent bg-white dark:bg-gray-800">
        <SkeletonLoader width="40px" height="40px" />
        <SkeletonLoader width="60%" height="24px" />
        <SkeletonLoader width="100%" height="8px" />
      </div>
    </template>
    <template v-else>
      <div 
        v-for="(stat, index) in stats" 
        :key="index"
        class="glass-card p-6 border-transparent hover-lift group bg-white dark:bg-gray-800 shadow-sm"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0" :class="stat.iconBgClass">
            <span class="material-symbols-outlined text-xl">{{ stat.icon }}</span>
          </div>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold" :class="stat.badge.class">
            {{ stat.badge.text }}
          </span>
        </div>
        
        <h3 class="text-3xl font-bold text-black dark:text-white mb-1">
          {{ stat.value }}
        </h3>
        <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
          {{ stat.label }}
        </p>
        
        <!-- Progress bar -->
        <div v-if="stat.progress" class="mt-4">
          <div class="h-1.5 bg-gray-50 dark:bg-white/10 rounded-full overflow-hidden">
            <div 
              class="h-full rounded-full transition-all duration-1000"
              :class="stat.progressClass"
              :style="{ width: `${stat.progress}%` }"
            ></div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import SkeletonLoader from '@/components/common/SkeletonLoader.vue';

defineProps({
  loading: {
    type: Boolean,
    required: true
  },
  stats: {
    type: Array,
    required: true
  }
});
</script>
