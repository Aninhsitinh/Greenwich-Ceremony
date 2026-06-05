<template>
  <div class="space-y-6">
    <!-- Stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-2xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm hover:shadow-lg dark:shadow-none hover:-translate-y-1 transition-all duration-300 group">
        <p class="text-[10px] text-gray-500 font-black uppercase tracking-widest">{{ $t('staff.seat_view.total_seats', 'Total Seats') }}</p>
        <p class="text-3xl font-black text-gray-900 dark:text-white mt-2 font-mono tracking-tighter">{{ totalCapacity }}</p>
      </div>
      <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-2xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm hover:shadow-lg dark:shadow-none hover:-translate-y-1 transition-all duration-300 group hover:border-[#003087]/30">
        <p class="text-[10px] text-gray-500 font-black uppercase tracking-widest">{{ $t('staff.seat_view.available', 'Available') }}</p>
        <p class="text-3xl font-black text-[#003087] dark:text-blue-400 mt-2 font-mono tracking-tighter">{{ availableCount }}</p>
      </div>
      <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-2xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm hover:shadow-lg dark:shadow-none hover:-translate-y-1 transition-all duration-300 group hover:border-indigo-500/30">
        <p class="text-[10px] text-gray-500 font-black uppercase tracking-widest">{{ $t('common.students', 'Students') }}</p>
        <p class="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-2 font-mono tracking-tighter">{{ studentCount }}</p>
      </div>
      <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-2xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm hover:shadow-lg dark:shadow-none hover:-translate-y-1 transition-all duration-300 group hover:border-purple-500/30">
        <p class="text-[10px] text-gray-500 font-black uppercase tracking-widest">{{ $t('staff.seat_view.parents', 'Parents') }}</p>
        <p class="text-3xl font-black text-purple-600 dark:text-purple-400 mt-2 font-mono tracking-tighter">{{ parentCount }}</p>
      </div>
    </div>

    <!-- Notification bar -->
    <div v-if="notification" class="p-3.5 rounded-2xl text-sm font-semibold flex items-center gap-2 animate-fade-in backdrop-blur-md"
      :class="notification.type === 'success' ? 'bg-blue-50/80 dark:bg-blue-900/20 text-[#003087] dark:text-blue-300 border border-blue-200 dark:border-blue-800' : 'bg-red-50/80 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'">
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
