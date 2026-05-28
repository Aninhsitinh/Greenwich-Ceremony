<template>
  <!-- Account Settings -->
  <div class="bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-white/10 p-6 shadow-sm">
    <div class="flex items-center gap-3 mb-6 border-b border-gray-50 dark:border-white/10 pb-4">
      <div class="w-10 h-10 rounded-lg bg-gray-50 dark:bg-white/5 flex items-center justify-center">
        <span class="material-symbols-outlined text-black dark:text-white">settings</span>
      </div>
      <h2 class="text-lg font-bold text-black dark:text-white">{{ $t('student.profile_view.account_settings') }}</h2>
    </div>
    
    <div class="space-y-2">
      <router-link 
        to="/student/change-password"
        class="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
      >
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
            <span class="material-symbols-outlined text-blue-600 dark:text-blue-400">lock</span>
          </div>
          <span class="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{{ $t('student.change_password') }}</span>
        </div>
        <span class="material-symbols-outlined text-gray-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
// Account settings links
</script>
