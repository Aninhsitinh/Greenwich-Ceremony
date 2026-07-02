<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('staff.student_list')"
  >
    <div class="min-h-screen bg-transparent pb-10">
      <!-- Main Content Flow -->
      <div class="w-full max-w-7xl mx-auto px-4 py-8 space-y-10">
        <!-- Ultra Modern Hero -->
        <StudentListHero />

        <!-- Animated Stats -->
        <StudentStats :statCards="statCards" />

        <!-- Search & Filters -->
        <StudentFilters
          v-model:searchQuery="searchQuery"
        />

        <!-- Student Cards Grid (now Table) -->
        <StudentCardGrid
          :students="students"
          :loading="loading"
          :exporting="exporting"
          :importing="importing"
          :togglingId="togglingId"
          :pagination="pagination"
          :getInitials="getInitials"
          :filterMajor="filterMajor"
          :filterStatus="filterStatus"
          :filterRegistration="filterRegistration"
          :filterGownSize="filterGownSize"
          @update:filterMajor="filterMajor = $event"
          @update:filterStatus="filterStatus = $event"
          @update:filterRegistration="filterRegistration = $event"
          @update:filterGownSize="filterGownSize = $event"
          @export="handleExport"
          @import="handleImport"
          @toggle-status="toggleStudentStatus"
          @toggle-registration="toggleRegistrationStatus"
          @load-page="loadPage"
        />
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { onMounted, onUnmounted, onActivated, watch } from 'vue';
import { useStaffStudents } from '@/composables/staff/useStaffStudents';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import StudentListHero from '@/components/student-list/StudentListHero.vue';
import StudentStats from '@/components/student-list/StudentStats.vue';
import StudentFilters from '@/components/student-list/StudentFilters.vue';
import StudentCardGrid from '@/components/student-list/StudentCardGrid.vue';

const {
  navigation,
  bottomNavigation,
  loading,
  importing,
  exporting,
  togglingId,
  students,
  pagination,
  searchQuery,
  filterMajor,
  filterStatus,
  filterRegistration,
  filterGownSize,
  statCards,
  loadStudents,
  loadPage,
  getInitials,
  toggleStudentStatus,
  toggleRegistrationStatus,
  handleImport,
  handleExport,
  initListeners
} = useStaffStudents();

import { debounce } from '@/utils/helpers';

let cleanup = null;

const debouncedLoadStudents = debounce(() => {
  loadStudents(1);
}, 500);

watch([searchQuery, filterMajor, filterStatus, filterRegistration, filterGownSize], () => {
  debouncedLoadStudents();
});

onMounted(() => {
  cleanup = initListeners();
});

onUnmounted(() => {
  if (cleanup) cleanup();
});

onActivated(() => {
  loadStudents(pagination.value.current);
});
</script>
