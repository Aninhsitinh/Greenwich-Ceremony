<template>
  <div class="lg:col-span-2 flex flex-col justify-between rounded-[2.5rem] p-8 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl border border-gray-200/50 dark:border-white/5 shadow-sm">
    <div>
      <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">{{ $t('staff.registration_growth', 'Registration Growth') }}</h3>
      <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">{{ $t('staff.registration_growth_desc', 'Chronological registration frequency timeline') }}</p>
    </div>

    <div v-if="loading" class="h-64 flex items-center justify-center">
      <div class="w-10 h-10 border-4 border-[#003087]/20 border-t-[#003087] rounded-full animate-spin"></div>
    </div>
    <div v-else class="relative w-full py-2">
      <!-- Smooth Interactive SVG Curve -->
      <svg 
        class="w-full h-56 overflow-visible filter drop-shadow-[0_0_10px_rgba(0,48,135,0.15)]"
        viewBox="0 0 500 200" 
        preserveAspectRatio="none"
        @mouseleave="$emit('update:hoveredPoint', null)"
      >
        <defs>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0052CC" stop-opacity="0.4" />
            <stop offset="100%" stop-color="#0052CC" stop-opacity="0.0" />
          </linearGradient>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0052CC" />
            <stop offset="50%" stop-color="#003087" />
            <stop offset="100%" stop-color="#1e3a8a" />
          </linearGradient>
        </defs>

        <!-- Grid Horizontal Lines -->
        <line x1="40" y1="20" x2="480" y2="20" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-dasharray="4" />
        <line x1="40" y1="70" x2="480" y2="70" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-dasharray="4" />
        <line x1="40" y1="120" x2="480" y2="120" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-dasharray="4" />
        <line x1="40" y1="170" x2="480" y2="170" stroke="currentColor" class="text-slate-200/50 dark:text-white/5" stroke-width="1" stroke-linecap="round" />

        <!-- Area under line -->
        <path :d="areaPath" fill="url(#areaGradient)" class="transition-all duration-1000 ease-out" />

        <!-- Main Spline Path Line -->
        <path 
          :d="splinePath" 
          fill="none" 
          stroke="url(#lineGradient)" 
          stroke-width="4.5" 
          stroke-linecap="round"
          filter="url(#glow-cyan)"
          class="transition-all duration-1000 ease-out"
        />

        <!-- Highlight Dots & Hover Targets -->
        <g v-for="(p, i) in splineCoordinates" :key="i">
          <circle 
            :cx="p.x" :cy="p.y" r="6" 
            fill="#0052CC" stroke="white" stroke-width="2.5"
            class="transition-all duration-300 drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] cursor-pointer"
            :class="hoveredPoint?.index === i ? 'scale-150 r-[9]' : ''"
            @mouseenter="$emit('update:hoveredPoint', { ...p, index: i })"
          />
          <circle 
            :cx="p.x" :cy="p.y" r="24" 
            fill="transparent" class="cursor-pointer"
            @mouseenter="$emit('update:hoveredPoint', { ...p, index: i })"
          />
        </g>
      </svg>

      <!-- Floating Elegant Tooltip -->
      <Transition name="fade-fast">
        <div 
          v-if="hoveredPoint" 
          class="absolute z-30 pointer-events-none rounded-xl p-3 bg-white/95 dark:bg-slate-950/95 border border-slate-200 dark:border-white/10 shadow-2xl backdrop-blur-md flex flex-col gap-0.5 text-left transform -translate-x-1/2 -translate-y-full"
          :style="{ left: `${(hoveredPoint.x / 500) * 100}%`, top: `${(hoveredPoint.y / 200) * 100 - 10}%` }"
        >
          <span class="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            {{ hoveredPoint.label }}
          </span>
          <span class="text-sm font-black text-slate-900 dark:text-white">
            {{ hoveredPoint.value }} {{ $t('staff.registrations', 'Registrations') }}
          </span>
        </div>
      </Transition>

      <!-- Dates labels row -->
      <div class="flex items-center justify-between px-[35px] mt-2">
        <span 
          v-for="(p, i) in splineCoordinates" 
          :key="i"
          class="text-[10px] font-black tracking-wider uppercase"
          :class="hoveredPoint?.index === i ? 'text-[#003087] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'"
        >
          {{ p.label }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  loading: Boolean,
  splineCoordinates: Array,
  splinePath: String,
  areaPath: String,
  hoveredPoint: Object
});

defineEmits(['update:hoveredPoint']);
</script>

<style scoped>
.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-fast-enter-from,
.fade-fast-leave-to {
  opacity: 0;
  transform: translate(-50%, -90%) scale(0.95);
}
</style>
