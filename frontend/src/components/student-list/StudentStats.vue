<template>
  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
    <div 
      v-for="(stat, index) in statCards"
      :key="index"
      class="group relative overflow-hidden rounded-[2rem] bg-white/60 dark:bg-white/[0.03] p-6 shadow-sm border border-gray-200/50 dark:border-white/5 backdrop-blur-2xl hover:shadow-lg dark:hover:shadow-none transition-all duration-500 transform hover:-translate-y-2 cursor-pointer"
    >
      <div :class="`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${stat.gradient}`"></div>
      <div class="relative z-10">
        <div :class="`w-14 h-14 rounded-xl ${stat.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`">
          <span :class="`material-symbols-outlined text-3xl ${stat.color}`">{{ stat.icon }}</span>
        </div>
        <p class="text-3xl font-black text-gray-900 dark:text-white mb-1 group-hover:text-white transition-colors">{{ stat.value }}</p>
        <p class="text-sm font-medium text-gray-600 dark:text-gray-400 group-hover:text-white/80 transition-colors">{{ stat.label }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  statCards: {
    type: Array,
    required: true
  }
});
</script>
