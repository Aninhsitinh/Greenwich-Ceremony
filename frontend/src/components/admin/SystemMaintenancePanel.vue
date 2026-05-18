<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
    <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
      <span class="material-symbols-outlined text-primary">build</span>
      System Maintenance
    </h2>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <button
        v-for="action in actions"
        :key="action.label"
        :class="[
          'flex items-center justify-center gap-3 px-6 py-4 border-2 rounded-xl transition-colors',
          action.bgClass
        ]"
      >
        <span :class="['material-symbols-outlined text-2xl', action.iconColor]">{{ action.icon }}</span>
        <div class="text-left">
          <p :class="['font-semibold', action.titleColor]">{{ action.label }}</p>
          <p :class="['text-xs', action.descColor]">{{ action.description }}</p>
        </div>
      </button>
    </div>
  </div>
</template>

<script setup>
const actions = [
  {
    icon: 'backup', label: 'Backup Database', description: 'Create system backup',
    bgClass: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30',
    iconColor: 'text-blue-600', titleColor: 'text-blue-900 dark:text-blue-400', descColor: 'text-blue-700 dark:text-blue-500'
  },
  {
    icon: 'cloud_upload', label: 'Export Data', description: 'Download all data',
    bgClass: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30',
    iconColor: 'text-green-600', titleColor: 'text-green-900 dark:text-green-400', descColor: 'text-green-700 dark:text-green-500'
  },
  {
    icon: 'delete_sweep', label: 'Clear Cache', description: 'Clear system cache',
    bgClass: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/30',
    iconColor: 'text-orange-600', titleColor: 'text-orange-900 dark:text-orange-400', descColor: 'text-orange-700 dark:text-orange-500'
  },
  {
    icon: 'restart_alt', label: 'Reset System', description: 'Factory reset',
    bgClass: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30',
    iconColor: 'text-red-600', titleColor: 'text-red-900 dark:text-red-400', descColor: 'text-red-700 dark:text-red-500'
  }
];
</script>
