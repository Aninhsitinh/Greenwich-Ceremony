<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.ceremony_monitor')"
  >
    <div class="min-h-screen bg-transparent pb-10">
      <!-- Exit Focus Mode Button -->
      <div 
        v-if="isFocusMode"
        class="fixed bottom-6 right-6 z-50 animate-bounce-in"
      >
        <button 
          @click="isFocusMode = false"
          class="w-14 h-14 rounded-full bg-primary text-white shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all group press-feedback"
          :title="$t('staff.exit_focus_mode', 'Exit Focus Mode')"
        >
          <span class="material-symbols-outlined text-3xl group-hover:rotate-12 transition-transform">visibility</span>
        </button>
      </div>

      <!-- Main Content Flow -->
      <div class="w-full px-4 md:px-8 py-6 space-y-6">
        <!-- Header -->
        <MonitorHeader
          :isFocusMode="isFocusMode"
          :ceremonyConnected="ceremonyConnected"
          @focus="isFocusMode = $event"
        />

        <!-- Main Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- On Stage Panel -->
          <MonitorStagePanel :onStageInfo="onStageInfo" :isFocusMode="isFocusMode" />

          <!-- Recent Check-ins Panel -->
          <MonitorCheckinsPanel
            :recentCheckins="recentCheckins"
            :isFocusMode="isFocusMode"
            :formatTS="formatTS"
          />
        </div>

        <!-- Queue Activity & Waiting List Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Waiting List Panel -->
          <MonitorQueuePanel
            v-model:waitingList="displayedWaitingList"
            v-model:filterMajor="filterMajor"
            :uniqueMajors="uniqueMajors"
            :loadingQueue="loadingQueue"
            :isFocusMode="isFocusMode"
            @sync="fetchQueue"
            @reorder="onQueueReorder"
          />

          <!-- Queue Activity Log -->
          <MonitorLogPanel
            :activityLog="activityLog"
            :isFocusMode="isFocusMode"
            :statusDot="statusDot"
            :statusBadge="statusBadge"
            :statusLabel="statusLabel"
            :formatTS="formatTS"
          />
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { useStaffCeremonyMonitor } from '@/composables/staff/useStaffCeremonyMonitor';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import MonitorHeader from '@/components/ceremony-monitor/MonitorHeader.vue';
import MonitorStagePanel from '@/components/ceremony-monitor/MonitorStagePanel.vue';
import MonitorCheckinsPanel from '@/components/ceremony-monitor/MonitorCheckinsPanel.vue';
import MonitorQueuePanel from '@/components/ceremony-monitor/MonitorQueuePanel.vue';
import MonitorLogPanel from '@/components/ceremony-monitor/MonitorLogPanel.vue';

const {
  navigation,
  bottomNavigation,
  isFocusMode,
  ceremonyConnected,
  onStageInfo,
  recentCheckins,
  activityLog,
  filterMajor,
  loadingQueue,
  formatTS,
  statusLabel,
  statusDot,
  statusBadge,
  fetchQueue,
  uniqueMajors,
  displayedWaitingList,
  onQueueReorder,
  initListeners
} = useStaffCeremonyMonitor();

let cleanup = null;

onMounted(() => {
  cleanup = initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});
</script>
