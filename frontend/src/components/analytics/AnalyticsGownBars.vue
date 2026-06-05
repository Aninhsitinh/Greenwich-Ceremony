<template>
  <div class="rounded-[2.5rem] p-8 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl border border-gray-200/50 dark:border-white/5 shadow-sm flex flex-col justify-between">
    <div>
      <h3 class="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-1">{{ $t('staff.gown_size_distribution', 'Gown Size Distribution') }}</h3>
      <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">{{ $t('staff.gown_size_distribution_desc', 'Stock preps and inventory size distribution') }}</p>
    </div>

    <div v-if="loading" class="h-64 flex items-center justify-center">
      <div class="w-10 h-10 border-4 border-[#003087]/20 border-t-[#003087] rounded-full animate-spin"></div>
    </div>
    <div v-else class="space-y-4 py-2">
      <div 
        v-for="size in sortedSizeDistribution" 
        :key="size.size"
        class="space-y-2 group"
      >
        <div class="flex items-center justify-between text-xs">
          <div class="flex items-center gap-2">
            <span class="w-8 font-black text-slate-900 dark:text-white text-left tracking-wider">
              {{ size.size }}
            </span>
            <span class="px-2 py-0.5 bg-slate-100 dark:bg-white/5 rounded-md font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase">
              {{ $t('staff.size_tag', 'Size Tag') }}
            </span>
          </div>
          <div class="flex items-center gap-2 font-mono">
            <span class="font-black text-slate-800 dark:text-white">{{ size.count }} {{ $t('staff.gowns', 'gowns') }}</span>
            <span class="text-slate-400 dark:text-slate-500">({{ size.percent }}%)</span>
          </div>
        </div>

        <!-- Interactive Progress Track -->
        <div class="h-3.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative border border-slate-200/20 dark:border-white/5">
          <div 
            class="h-full rounded-full bg-gradient-to-r from-[#003087] via-blue-600 to-[#0052CC] transition-all duration-1000 ease-out filter group-hover:brightness-110"
            :style="{ width: `${size.percent}%` }"
          ></div>
          <div class="absolute inset-0 flex justify-between pointer-events-none px-4">
            <div class="w-1 h-full bg-white/20 dark:bg-black/10"></div>
            <div class="w-1 h-full bg-white/20 dark:bg-black/10"></div>
            <div class="w-1 h-full bg-white/20 dark:bg-black/10"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="!sortedSizeDistribution.length" class="text-center py-10">
        <span class="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-600 mb-2">inventory_2</span>
        <p class="text-xs text-slate-500 font-medium">{{ $t('staff.no_gown_orders', 'No gown orders recorded yet') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  loading: Boolean,
  sortedSizeDistribution: Array
});
</script>
