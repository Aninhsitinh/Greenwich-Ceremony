<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.dashboard')"
  >
    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      <!-- Hero Section -->
      <StaffDashboardHero :user="user" :currentDate="currentDate" />

      <!-- Stats Grid -->
      <StaffDashboardStats :loading="loading" :stats="stats" />

      <!-- Charts Section -->
      <StaffDashboardCharts :loading="loading" :timelineChartData="timelineChartData" :majorsChartData="majorsChartData" />

      <!-- Quick Actions & Recent Activity -->
      <StaffDashboardActivity
        :loading="loading"
        :quickActions="quickActions"
        :recentActivity="recentActivity"
        :scanStats="scanStats"
      />
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted, onActivated } from 'vue';
import { useStaffDashboard } from '@/composables/staff/useStaffDashboard';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import StaffDashboardHero from '@/components/staff-dashboard/StaffDashboardHero.vue';
import StaffDashboardStats from '@/components/staff-dashboard/StaffDashboardStats.vue';
import StaffDashboardCharts from '@/components/staff-dashboard/StaffDashboardCharts.vue';
import StaffDashboardActivity from '@/components/staff-dashboard/StaffDashboardActivity.vue';

const {
  user,
  navigation,
  bottomNavigation,
  currentDate,
  loading,
  stats,
  majorsChartData,
  timelineChartData,
  quickActions,
  scanStats,
  recentActivity,
  initListeners
} = useStaffDashboard();

let cleanup = null;

onMounted(() => {
  cleanup = initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});

onActivated(() => {
  // handled automatically by useStaffDashboard logic ref triggers
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { @apply bg-gray-100 dark:bg-gray-700 rounded-full; }
.custom-scrollbar::-webkit-scrollbar-thumb { @apply bg-gray-300 dark:bg-gray-600 rounded-full hover:bg-gray-400; }
</style>
