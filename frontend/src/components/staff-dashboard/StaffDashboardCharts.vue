<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Timeline Chart Container -->
    <div class="relative overflow-hidden rounded-[2rem] border border-gray-200/50 dark:border-white/5 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl p-6 shadow-sm hover:shadow-xl dark:shadow-none transition-all duration-300">
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#003087] via-blue-500 to-indigo-500"></div>
      
      <div class="flex items-center justify-between mb-6">
        <div>
          <p class="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase">{{ $t('staff.dashboard_view.operational_telemetry') }}</p>
          <h2 class="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-[#003087] dark:text-blue-400 text-xl">timeline</span>
            {{ $t('staff.dashboard_view.registration_timeline') }}
          </h2>
        </div>
      </div>
      
      <div class="h-64 flex items-center justify-center relative">
         <template v-if="loading">
           <div class="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
         </template>
         <Line v-else-if="timelineChartData" :data="timelineChartData" :options="chartOptions" />
         <div v-else class="text-center py-10 space-y-2">
            <span class="material-symbols-outlined text-4xl text-slate-350 dark:text-slate-650">query_stats</span>
            <p class="text-slate-400 text-xs font-bold uppercase tracking-wider">{{ $t('staff.dashboard_view.no_timeline_data') }}</p>
         </div>
      </div>
    </div>
    
    <!-- Majors Chart Container -->
    <div class="relative overflow-hidden rounded-[2rem] border border-gray-200/50 dark:border-white/5 bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl p-6 shadow-sm hover:shadow-xl dark:shadow-none transition-all duration-300">
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0052CC] via-indigo-500 to-purple-500"></div>
      
      <div class="flex items-center justify-between mb-6">
        <div>
          <p class="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase">{{ $t('staff.dashboard_view.demographics_distribution') }}</p>
          <h2 class="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-indigo-500 dark:text-indigo-400 text-xl">pie_chart</span>
            {{ $t('staff.dashboard_view.registrations_by_major') }}
          </h2>
        </div>
      </div>
      
      <div class="h-64 flex items-center justify-center relative">
         <template v-if="loading">
           <div class="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
         </template>
         <Doughnut v-else-if="majorsChartData" :data="majorsChartData" :options="chartOptions" />
         <div v-else class="text-center py-10 space-y-2">
            <span class="material-symbols-outlined text-4xl text-slate-350 dark:text-slate-650">pie_chart_off</span>
            <p class="text-slate-400 text-xs font-bold uppercase tracking-wider">{{ $t('staff.dashboard_view.no_distribution_data') }}</p>
         </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Doughnut, Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  CategoryScale,
  ArcElement
} from 'chart.js';

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  CategoryScale,
  ArcElement
);

defineProps({
  loading: {
    type: Boolean,
    required: true
  },
  timelineChartData: {
    type: Object,
    default: null
  },
  majorsChartData: {
    type: Object,
    default: null
  }
});

const chartOptions = computed(() => {
  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: textColor,
          font: {
            family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            size: 10,
            weight: 'bold'
          }
        }
      },
      tooltip: {
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        titleColor: isDark ? '#ffffff' : '#0f172a',
        bodyColor: isDark ? '#94a3b8' : '#475569',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 12
      }
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { size: 9, weight: 'bold' } }
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { size: 9, weight: 'bold' } }
      }
    }
  };
});
</script>

