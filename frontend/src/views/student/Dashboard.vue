<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('student.dashboard')"
  >
    <!-- Celebration Trigger -->
    <Celebration :trigger="progressPercentage === 100" />

    <!-- Offline Banner -->
    <div v-if="!isOnline" class="w-full max-w-7xl mx-auto px-4 pt-4">
      <div class="bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-xl flex items-center gap-3">
        <span class="material-symbols-outlined">wifi_off</span>
        <span class="font-medium text-sm">You're offline. Displaying cached dashboard information.</span>
      </div>
    </div>

    <div class="w-full max-w-7xl mx-auto px-4 py-6 space-y-6">
      <!-- Hero Section -->
      <DashboardHero
        :user="user"
        :countdown="countdown"
        :progress-percentage="progressPercentage"
        :completed-tasks="completedTasks"
        :total-tasks="checklist.length"
        :ceremony-year="ceremonyYear"
        :ceremony-date="ceremonyDate"
      />

      <!-- Stats Cards -->
      <DashboardStats
        :loading="loading"
        :stats="stats"
      />

      <!-- Journey Checklist -->
      <JourneyChecklist
        :loading="loading"
        :checklist="checklist"
        :completed-tasks="completedTasks"
        :total-tasks="checklist.length"
      />

      <!-- Refund Status -->
      <RefundStatus
        :data="registrationData"
      />

      <!-- Timeline Section -->
      <CeremonyTimeline
        :timeline="timeline"
      />
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted } from 'vue';
import { useStudentDashboard } from '@/composables/student/useStudentDashboard';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import Celebration from '@/components/common/Celebration.vue';
import DashboardHero from '@/components/dashboard/DashboardHero.vue';
import DashboardStats from '@/components/dashboard/DashboardStats.vue';
import JourneyChecklist from '@/components/dashboard/JourneyChecklist.vue';
import RefundStatus from '@/components/dashboard/RefundStatus.vue';
import CeremonyTimeline from '@/components/dashboard/CeremonyTimeline.vue';

const {
  user,
  registrationData,
  loading,
  isOnline,
  countdown,
  ceremonyDate,
  ceremonyYear,
  navigation,
  bottomNavigation,
  checklist,
  completedTasks,
  progressPercentage,
  stats,
  timeline,
  loadJourneyProgress
} = useStudentDashboard();

onMounted(() => {
  loadJourneyProgress();
});
</script>

<style scoped>
.glass-card {
  @apply bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 rounded-[2.5rem];
}

.shadow-glow {
  box-shadow: 0 0 20px rgba(99, 102, 241, 0.4);
  animation: pulse-glow 2s infinite;
}

@keyframes pulse-glow {
  0% {
    box-shadow: 0 0 10px rgba(99, 102, 241, 0.4);
    transform: scale(1);
  }
  50% {
    box-shadow: 0 0 25px rgba(99, 102, 241, 0.6);
    transform: scale(1.02);
  }
  100% {
    box-shadow: 0 0 10px rgba(99, 102, 241, 0.4);
    transform: scale(1);
  }
}

.shadow-premium {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  @apply bg-transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  @apply bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600;
}
</style>
