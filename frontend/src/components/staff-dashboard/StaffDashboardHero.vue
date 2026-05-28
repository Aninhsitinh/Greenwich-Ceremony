<template>
  <div class="relative overflow-hidden rounded-[2rem] border border-emerald-500/20 dark:border-emerald-500/10 bg-gradient-to-br from-emerald-950 via-slate-900 to-indigo-950 shadow-[0_20px_50px_rgba(0,0,0,0.3)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.65)] p-6 sm:p-8 group">
    <!-- SVG Technical/Digital Grid overlay for Command Center feel -->
    <div class="absolute inset-0 opacity-10 pointer-events-none -z-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
    
    <!-- Dynamic Glowing Ambient Orbs -->
    <div class="absolute -right-16 -top-16 w-80 h-80 bg-emerald-500/15 rounded-full blur-[90px] pointer-events-none group-hover:scale-110 transition-transform duration-1000"></div>
    <div class="absolute -left-16 -bottom-16 w-80 h-80 bg-indigo-500/10 rounded-full blur-[90px] pointer-events-none group-hover:scale-110 transition-transform duration-1000" style="animation-delay: 2s"></div>

    <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
      <div class="space-y-4">
        <!-- Logo/Icon Badge -->
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 p-3 shadow-[0_8px_20px_rgba(16,185,129,0.3)] flex items-center justify-center shrink-0 border border-emerald-300/30">
            <span class="material-symbols-outlined text-2xl text-white font-black animate-pulse">analytics</span>
          </div>
          <div>
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-1">
              <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
              <span class="text-[9px] font-black uppercase tracking-[0.25em] text-emerald-300">{{ $t('staff.dashboard') }}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none">
              {{ $t('auth.welcome_back') }}!
            </h1>
          </div>
        </div>
        
        <!-- Welcome Text -->
        <div>
          <p class="text-xl sm:text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-emerald-300">
            {{ user?.fullName || 'Operator' }}
          </p>
          <p class="text-slate-400 text-xs font-semibold uppercase tracking-widest mt-1 flex items-center gap-1.5">
            <span class="material-symbols-outlined text-sm text-emerald-400">admin_panel_settings</span>
            {{ $t('staff.dashboard_view.command_center') }}
          </p>
        </div>
      </div>
      
      <!-- Premium Glass Date Widget -->
      <div class="text-left md:text-right shrink-0">
        <div class="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] flex flex-col md:items-end justify-center min-w-[200px] transition-all hover:bg-white/[0.08] hover:border-emerald-500/30">
          <p class="text-slate-400 text-[10px] uppercase tracking-[0.25em] font-black mb-1.5">{{ $t('staff.dashboard_view.operational_date') }}</p>
          <p class="text-xl font-black text-white font-mono tracking-tight drop-shadow-[0_2px_5px_rgba(0,0,0,0.3)]">{{ currentDate }}</p>
          
          <div class="mt-3 pt-3 border-t border-white/5 w-full flex items-center md:justify-end gap-2.5">
            <div class="relative flex h-2.5 w-2.5">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
            </div>
            <span class="text-[9px] font-black text-slate-300 uppercase tracking-widest">{{ $t('staff.dashboard_view.system_secure') }}</span>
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

