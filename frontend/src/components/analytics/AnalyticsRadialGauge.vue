<template>
  <div class="lg:col-span-1 flex flex-col justify-between rounded-[2.5rem] p-8 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl border border-gray-200/50 dark:border-white/5 shadow-sm">
    <div>
      <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">{{ $t('staff.check_in_status', 'Check-in Status') }}</h3>
      <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">{{ $t('staff.check_in_status_desc', 'Proportion of scanned entry ticket arrivals') }}</p>
    </div>

    <div v-if="loading" class="h-64 flex items-center justify-center">
      <div class="w-10 h-10 border-4 border-[#003087]/20 border-t-[#003087] rounded-full animate-spin"></div>
    </div>
    <div v-else class="relative flex flex-col items-center justify-center py-4">
      <!-- Semicircle SVG Gauge -->
      <svg class="w-60 h-60 transform -rotate-90 filter drop-shadow-[0_0_15px_rgba(99,102,241,0.2)]" viewBox="0 0 120 120">
        <circle
          cx="60" cy="60" r="50"
          fill="none" stroke="currentColor"
          class="text-slate-100 dark:text-slate-800"
          stroke-width="8"
          stroke-dasharray="235.6 314"
          stroke-dashoffset="0"
          stroke-linecap="round"
          transform="rotate(135, 60, 60)"
        />
        <circle
          cx="60" cy="60" r="50"
          fill="none" stroke="url(#radialGradient)"
          stroke-width="10"
          :stroke-dasharray="235.6"
          :stroke-dashoffset="radialOffset"
          stroke-linecap="round"
          filter="url(#glow-indigo)"
          class="transition-all duration-1000 ease-out"
          transform="rotate(135, 60, 60)"
        />
        <defs>
          <linearGradient id="radialGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#003087" />
            <stop offset="100%" stop-color="#0052CC" />
          </linearGradient>
        </defs>
      </svg>

      <!-- Floating Text in Middle -->
      <div class="absolute inset-0 flex flex-col items-center justify-center mt-[-20px]">
        <span class="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
          {{ checkInPercentage }}%
        </span>
        <span class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
          {{ confirmedCheckins }} / {{ totalCheckins }} {{ $t('staff.arrived', 'ARRIVED') }}
        </span>
      </div>

      <div class="w-full flex items-center justify-between border-t border-slate-200/50 dark:border-white/5 pt-5 mt-4 text-center">
        <div class="flex-1">
          <p class="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-0.5">{{ $t('staff.absent', 'Absent') }}</p>
          <p class="text-lg font-black text-slate-700 dark:text-slate-300">
            {{ totalCheckins - confirmedCheckins }}
          </p>
        </div>
        <div class="w-px h-8 bg-slate-200 dark:bg-white/5"></div>
        <div class="flex-1">
          <p class="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-0.5">{{ $t('staff.target', 'Target') }}</p>
          <p class="text-lg font-black text-slate-700 dark:text-slate-300">
            {{ totalCheckins }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  loading: Boolean,
  radialOffset: Number,
  checkInPercentage: Number,
  confirmedCheckins: Number,
  totalCheckins: Number
});
</script>
