<template>
  <div class="rounded-[2.5rem] p-8 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl border border-gray-200/50 dark:border-white/5 shadow-sm flex flex-col justify-between">
    <div>
      <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">{{ $t('staff.major_distribution', 'Major Distribution') }}</h3>
      <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">{{ $t('staff.major_distribution_desc', 'Visual breakdown of registered academic courses') }}</p>
    </div>

    <div v-if="loading" class="h-64 flex items-center justify-center">
      <div class="w-10 h-10 border-4 border-[#003087]/20 border-t-[#003087] rounded-full animate-spin"></div>
    </div>
    <div v-else class="flex flex-col sm:flex-row items-center gap-8 py-4">

      <!-- SVG Segmented Donut -->
      <div class="relative w-44 h-44 flex-shrink-0 filter drop-shadow-[0_5px_15px_rgba(0,0,0,0.1)]">
        <svg class="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80" cy="80" r="60"
            fill="none" stroke="currentColor"
            class="text-slate-100 dark:text-slate-800"
            stroke-width="12"
          />
          <circle
            v-for="(seg, i) in donutSegments"
            :key="i"
            cx="80" cy="80" r="60"
            fill="none"
            :stroke="seg.color"
            :stroke-width="hoveredSegment === i ? 18 : 12"
            :stroke-dasharray="seg.strokeDasharray"
            :stroke-dashoffset="seg.strokeDashoffset"
            class="transition-all duration-500 ease-out cursor-pointer"
            @mouseenter="$emit('update:hoveredSegment', i)"
            @mouseleave="$emit('update:hoveredSegment', null)"
          />
        </svg>

        <!-- Core Overlay Text -->
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span class="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
            {{ activeSegment?.value || totalMajorsCount }}
          </span>
          <span class="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5">
            {{ activeSegment?.label || $t('staff.total_majors', 'Total Majors') }}
          </span>
        </div>
      </div>

      <!-- Legend Grid -->
      <div class="flex-1 w-full space-y-3">
        <div 
          v-for="(seg, i) in donutSegments" 
          :key="i"
          class="flex items-center justify-between p-2 rounded-xl border border-transparent transition-all duration-300"
          :class="hoveredSegment === i ? 'bg-white/80 dark:bg-white/5 border-gray-200/50 dark:border-white/10 scale-[1.03]' : ''"
          @mouseenter="$emit('update:hoveredSegment', i)"
          @mouseleave="$emit('update:hoveredSegment', null)"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-3.5 h-3.5 rounded-lg flex-shrink-0" :style="{ backgroundColor: seg.color }"></div>
            <span class="text-xs font-bold text-slate-700 dark:text-slate-300 truncate tracking-wide">
              {{ seg.label }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-black text-slate-900 dark:text-white">{{ seg.value }}</span>
            <span class="text-[10px] text-slate-400 dark:text-slate-500 font-bold">({{ seg.percent }}%)</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  loading: Boolean,
  donutSegments: Array,
  activeSegment: Object,
  totalMajorsCount: Number,
  hoveredSegment: Number
});

defineEmits(['update:hoveredSegment']);
</script>
