<template>
  <div class="relative overflow-hidden rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-8 sm:p-10 group transition-all duration-500">
    <!-- SVG Technical/Digital Grid overlay -->
    <div class="absolute inset-0 opacity-[0.03] pointer-events-none -z-10 bg-[radial-gradient(#003087_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
    
    <!-- Dynamic Glowing Ambient Orbs -->
    <div class="absolute -right-16 -top-16 w-80 h-80 bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-[90px] pointer-events-none group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-1000"></div>
    <div class="absolute -left-16 -bottom-16 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-[90px] pointer-events-none group-hover:scale-110 transition-transform duration-1000" style="animation-delay: 2s"></div>

    <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
      <div class="space-y-5">
        <!-- Logo/Icon Badge -->
        <div class="flex items-center gap-5">
          <div class="w-16 h-16 rounded-[1.25rem] bg-gradient-to-br from-[#003087] to-[#0052CC] p-4 shadow-[0_8px_20px_rgba(0,48,135,0.2)] dark:shadow-[0_8px_20px_rgba(0,48,135,0.4)] flex items-center justify-center shrink-0 border border-blue-400/20 relative overflow-hidden">
            <div class="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <span class="material-symbols-outlined text-3xl text-white font-black animate-pulse-slow">analytics</span>
          </div>
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 rounded-full mb-1">
              <span class="w-1.5 h-1.5 bg-[#003087] dark:bg-blue-400 rounded-full animate-ping"></span>
              <span class="text-[9px] font-black uppercase tracking-[0.25em] text-[#003087] dark:text-blue-300">{{ $t('staff.dashboard') }}</span>
            </div>
            <h1 class="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight leading-none">
              {{ $t('auth.welcome_back') }}!
            </h1>
          </div>
        </div>
        
        <!-- Welcome Text -->
        <div class="pl-2">
          <p class="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#003087] to-indigo-600 dark:from-blue-300 dark:to-indigo-300">
            {{ user?.fullName || 'Operator' }}
          </p>
          <p class="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-2 flex items-center gap-1.5">
            <span class="material-symbols-outlined text-sm text-[#003087] dark:text-blue-400">admin_panel_settings</span>
            {{ $t('staff.dashboard_view.command_center') }}
          </p>
        </div>
      </div>
      
      <!-- Premium Glass Date Widget -->
      <div class="text-left md:text-right shrink-0 mt-4 md:mt-0">
        <div class="p-6 rounded-3xl bg-white/50 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-2xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] flex flex-col md:items-end justify-center min-w-[220px] transition-all duration-300 hover:bg-white/70 dark:hover:bg-white/[0.08] hover:border-blue-500/30">
          <p class="text-gray-500 dark:text-gray-400 text-[10px] uppercase tracking-[0.25em] font-black mb-2">{{ $t('staff.dashboard_view.operational_date') }}</p>
          <p class="text-2xl font-black text-gray-900 dark:text-white font-mono tracking-tight">{{ currentDate }}</p>
          
          <div class="mt-4 pt-4 border-t border-gray-200 dark:border-white/10 w-full flex items-center md:justify-end gap-3">
            <div class="relative flex h-2.5 w-2.5">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#003087] dark:bg-blue-500 shadow-[0_0_8px_rgba(0,48,135,0.5)] dark:shadow-[0_0_8px_#3b82f6]"></span>
            </div>
            <span class="text-[10px] font-black text-gray-600 dark:text-gray-300 uppercase tracking-widest">{{ $t('staff.dashboard_view.system_secure') }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  user: {
    type: Object,
    default: null
  },
  currentDate: {
    type: String,
    required: true
  }
});
</script>

<style scoped>
@keyframes pulse-slow {
  0%, 100% { opacity: 0.7; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.1); }
}
.animate-pulse-slow {
  animation: pulse-slow 3s ease-in-out infinite;
}
</style>
