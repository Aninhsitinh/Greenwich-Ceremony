<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.analytics_title', 'Ceremony Analytics')"
  >
    <div class="w-full max-w-7xl mx-auto px-4 py-8 space-y-8 min-h-screen bg-transparent pb-24">
      
      <!-- Global SVG Filters for Neon Glow -->
      <svg class="absolute w-0 h-0" width="0" height="0">
        <defs>
          <filter id="glow-indigo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
      </svg>

      <!-- Ultra Modern Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 class="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-2">
            {{ $t('staff.analytics_insight', 'Ceremony Insight') }}
          </h1>
          <p class="text-slate-500 dark:text-slate-400 font-medium text-sm">
            {{ $t('staff.analytics_desc', 'Real-time visual metrics, interactive logs and graduation statistics') }}
          </p>
        </div>
        <div class="flex items-center gap-3">
          <button 
            @click="loadData" 
            :disabled="loading"
            class="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/60 dark:bg-white/[0.03] border border-gray-200/50 dark:border-white/5 backdrop-blur-2xl hover:bg-white/80 dark:hover:bg-white/10 text-slate-800 dark:text-white font-black text-sm transition-all shadow-sm active:scale-[0.98] disabled:opacity-50"
          >
            <span :class="['material-symbols-outlined text-sm', loading && 'animate-spin']">refresh</span>
            {{ $t('staff.refresh_intelligence', 'Refresh Intelligence') }}
          </button>
        </div>
      </div>

      <!-- Quick Stats Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div 
          v-for="stat in quickStats" 
          :key="stat.label" 
          class="relative overflow-hidden group rounded-[2rem] p-6 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl border border-gray-200/50 dark:border-white/5 shadow-sm hover:shadow-lg dark:hover:shadow-none transition-all duration-300 hover:-translate-y-1.5"
        >
          <div class="flex items-center justify-between mb-4">
            <div :class="`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center text-white shadow-lg`">
              <span class="material-symbols-outlined text-2xl">{{ stat.icon }}</span>
            </div>
            <span class="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-full">{{ stat.trend }}</span>
          </div>
          <p class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-1">{{ stat.value }}</p>
          <p class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{{ stat.label }}</p>
        </div>
      </div>

      <!-- Main Visualizations Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AnalyticsRadialGauge
          :loading="loading"
          :radialOffset="radialOffset"
          :checkInPercentage="checkInPercentage"
          :confirmedCheckins="confirmedCheckins"
          :totalCheckins="totalCheckins"
        />
        <AnalyticsSplineChart
          :loading="loading"
          :splineCoordinates="splineCoordinates"
          :splinePath="splinePath"
          :areaPath="areaPath"
          v-model:hoveredPoint="hoveredPoint"
        />
      </div>

      <!-- Secondary Operation Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticsDonutChart
          :loading="loading"
          :donutSegments="donutSegments"
          :activeSegment="activeSegment"
          :totalMajorsCount="totalMajorsCount"
          v-model:hoveredSegment="hoveredSegment"
        />
        <AnalyticsGownBars
          :loading="loading"
          :sortedSizeDistribution="sortedSizeDistribution"
        />
      </div>

    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted } from 'vue';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import AnalyticsRadialGauge from '@/components/analytics/AnalyticsRadialGauge.vue';
import AnalyticsSplineChart from '@/components/analytics/AnalyticsSplineChart.vue';
import AnalyticsDonutChart from '@/components/analytics/AnalyticsDonutChart.vue';
import AnalyticsGownBars from '@/components/analytics/AnalyticsGownBars.vue';
import { useStaffAnalytics } from '@/composables/staff/useStaffAnalytics';

const {
  loading,
  navigation,
  bottomNavigation,
  quickStats,
  confirmedCheckins,
  totalCheckins,
  checkInPercentage,
  radialOffset,
  sortedSizeDistribution,
  totalMajorsCount,
  donutSegments,
  activeSegment,
  hoveredSegment,
  hoveredPoint,
  splineCoordinates,
  splinePath,
  areaPath,
  loadData
} = useStaffAnalytics();

onMounted(() => {
  loadData();
});
</script>
