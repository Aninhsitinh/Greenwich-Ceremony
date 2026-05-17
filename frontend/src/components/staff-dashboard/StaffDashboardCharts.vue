<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="glass-card p-6 border-transparent bg-white dark:bg-black shadow-sm">
      <h2 class="text-lg font-bold text-black dark:text-white mb-4">Registration Timeline (Last 7 Days)</h2>
      <div class="h-64 flex items-center justify-center relative">
         <template v-if="loading"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></template>
         <Line v-else-if="timelineChartData" :data="timelineChartData" :options="{ responsive: true, maintainAspectRatio: false }" />
         <p v-else class="text-gray-500 text-sm">No data available</p>
      </div>
    </div>
    
    <div class="glass-card p-6 border-transparent bg-white dark:bg-black shadow-sm">
      <h2 class="text-lg font-bold text-black dark:text-white mb-4">Registrations by Major</h2>
      <div class="h-64 flex items-center justify-center relative">
         <template v-if="loading"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></template>
         <Doughnut v-else-if="majorsChartData" :data="majorsChartData" :options="{ responsive: true, maintainAspectRatio: false }" />
         <p v-else class="text-gray-500 text-sm">No data available</p>
      </div>
    </div>
  </div>
</template>

<script setup>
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
</script>
