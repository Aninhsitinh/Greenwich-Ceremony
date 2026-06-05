<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <template v-if="loading">
      <div v-for="i in 4" :key="i" class="p-6 h-40 flex flex-col justify-between rounded-3xl border border-gray-200/50 dark:border-white/5 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl shadow-sm">
        <SkeletonLoader width="40px" height="40px" variant="circle" />
        <SkeletonLoader width="60%" height="24px" />
        <SkeletonLoader width="100%" height="8px" />
      </div>
    </template>
    <template v-else>
      <div 
        v-for="(stat, index) in stats" 
        :key="index"
        class="rounded-[2rem] p-6 relative overflow-hidden transition-all duration-350 hover:-translate-y-1.5 hover:shadow-xl dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] border border-gray-200/50 dark:border-white/5 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl group"
        :class="getCardThemeClass(index)"
      >
        <!-- Dynamic colored background glow on hover -->
        <div class="absolute -bottom-16 -right-16 w-32 h-32 rounded-full blur-[40px] opacity-0 group-hover:opacity-20 transition-opacity duration-500" :class="getGlowBgClass(index)"></div>

        <div class="flex items-start justify-between mb-4 relative z-10">
          <!-- Icon capsule with gradient background -->
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-md transition-transform group-hover:scale-110 duration-350" :class="getGradientClass(index)">
            <span class="material-symbols-outlined text-xl">{{ stat.icon }}</span>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider shadow-sm" :class="stat.badge.class">
            {{ stat.badge.text }}
          </span>
        </div>
        
        <div class="relative z-10 mt-6">
          <h3 class="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mb-1 font-mono tracking-tight">
            {{ stat.value }}
          </h3>
          <p class="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            {{ stat.label }}
          </p>
        </div>
        
        <!-- Premium Shimming Progress Bar -->
        <div v-if="stat.progress" class="mt-5 relative z-10">
          <div class="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-bold font-mono mb-1.5">
            <span>{{ $t('staff.dashboard_view.progress') }}</span>
            <span>{{ Math.round(stat.progress) }}%</span>
          </div>
          <div class="h-2 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200/40 dark:border-slate-850">
            <div 
              class="h-full rounded-full transition-all duration-1000 relative progress-bar-shimmer"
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

const getCardThemeClass = (index) => {
  const themes = [
    'hover:border-blue-500/30 dark:hover:border-blue-400/30',
    'hover:border-[#003087]/30 dark:hover:border-[#0052CC]/30',
    'hover:border-purple-500/30 dark:hover:border-purple-400/30',
    'hover:border-orange-500/30 dark:hover:border-orange-400/30'
  ];
  return themes[index] || 'hover:border-indigo-500/30';
};

const getGradientClass = (index) => {
  const gradients = [
    'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_4px_15px_rgba(59,130,246,0.3)]',
    'bg-gradient-to-br from-[#003087] to-[#0052CC] shadow-[0_4px_15px_rgba(0,48,135,0.3)]',
    'bg-gradient-to-br from-purple-500 to-indigo-600 shadow-[0_4px_15px_rgba(168,85,247,0.3)]',
    'bg-gradient-to-br from-orange-400 to-amber-500 shadow-[0_4px_15px_rgba(251,146,60,0.3)]'
  ];
  return gradients[index] || 'bg-gradient-to-br from-indigo-500 to-purple-600';
};

const getGlowBgClass = (index) => {
  const bgClasses = [
    'bg-blue-500',
    'bg-[#003087]',
    'bg-purple-500',
    'bg-orange-500'
  ];
  return bgClasses[index] || 'bg-indigo-500';
};
</script>

<style scoped>
.progress-bar-shimmer::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.25) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  background-size: 200% 100%;
  animation: shine 2.5s infinite linear;
}

@keyframes shine {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>

