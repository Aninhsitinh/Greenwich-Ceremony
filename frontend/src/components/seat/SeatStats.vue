<template>
  <div class="space-y-6">
    <!-- Stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
        <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">{{ $t('staff.seat_view.total_seats', 'Total Seats') }}</p>
        <p class="text-3xl font-black text-gray-900 dark:text-white mt-1">{{ totalCapacity }}</p>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
        <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">{{ $t('staff.seat_view.available', 'Available') }}</p>
        <p class="text-3xl font-black text-emerald-600 mt-1">{{ availableCount }}</p>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
        <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">{{ $t('common.students', 'Students') }}</p>
        <p class="text-3xl font-black text-indigo-600 mt-1">{{ studentCount }}</p>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
        <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider">{{ $t('staff.seat_view.parents', 'Parents') }}</p>
        <p class="text-3xl font-black text-purple-600 mt-1">{{ parentCount }}</p>
      </div>
    </div>

    <!-- Notification bar -->
    <div v-if="notification" class="p-3 rounded-xl text-sm font-semibold flex items-center gap-2 animate-fade-in"
      :class="notification.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'">
      <span class="material-symbols-outlined text-base">{{ notification.type === 'success' ? 'check_circle' : 'error' }}</span>
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  totalCapacity: {
    type: Number,
    required: true
  },
  availableCount: {
    type: Number,
    required: true
  },
  studentCount: {
    type: Number,
    required: true
  },
  parentCount: {
    type: Number,
    required: true
  },
  notification: {
    type: Object,
    default: null
  }
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
</style>
