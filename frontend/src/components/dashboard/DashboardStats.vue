<template>
  <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
    <template v-if="loading">
      <div v-for="i in 5" :key="i" class="glass-card p-5 h-28 flex flex-col justify-between border-transparent">
        <SkeletonLoader width="32px" height="32px" />
        <SkeletonLoader width="100%" height="20px" />
      </div>
    </template>
    <template v-else>
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="glass p-5 rounded-2xl hover-lift group border-transparent relative overflow-hidden"
      >
        <!-- Decorative circle -->
        <div class="absolute -top-4 -right-4 w-12 h-12 rounded-full opacity-10 group-hover:scale-150 transition-transform duration-700" :class="stat.iconBgClass"></div>
        
        <div class="flex items-start justify-between mb-4 relative z-10">
          <div 
            class="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg"
            :class="stat.iconBgClass"
          >
            <span class="material-symbols-outlined text-xl">{{ stat.icon }}</span>
          </div>
          <span v-if="stat.badge" class="px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-sm" :class="stat.badgeClass">{{ stat.badge }}</span>
        </div>
        <p class="text-3xl font-black text-black dark:text-white mb-1 italic tracking-tighter">{{ stat.value }}</p>
        <p class="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-[0.1em]">{{ stat.label }}</p>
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
