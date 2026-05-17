<template>
  <div class="rounded-3xl backdrop-blur-md shadow-premium border border-white/10 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 dark:from-emerald-950 dark:via-gray-900 dark:to-black p-8 overflow-hidden relative group">
    <!-- Subtle noise overlay for texture -->
    <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay pointer-events-none"></div>
    <div class="absolute -right-20 -top-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px] pointer-events-none"></div>
    <div class="flex items-start justify-between relative z-10">
      <div>
        <div class="flex items-center gap-3 mb-4">
          <div class="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-xl">
            <span class="material-symbols-outlined text-2xl text-white">workspace_premium</span>
          </div>
          <div>
            <p class="text-white/60 text-xs font-black uppercase tracking-[0.2em]">{{ $t('staff.dashboard') }}</p>
            <h1 class="text-3xl font-black text-white drop-shadow-md">{{ $t('auth.welcome_back') }}!</h1>
          </div>
        </div>
        <p class="text-xl font-black text-white max-w-2xl drop-shadow-sm">
          {{ user?.fullName }}
        </p>
        <p class="text-white/80 mt-1 font-medium italic">Manage ceremony operations with confidence</p>
      </div>
      
      <!-- Date Card -->
      <div class="hidden lg:block text-right">
        <div class="glass-card bg-white/10 p-4 border-white/20 backdrop-blur-md neon-glow-success">
          <p class="text-white/50 text-xs uppercase tracking-widest mb-1 font-bold">Today</p>
          <p class="text-2xl font-black text-white drop-shadow-sm">{{ currentDate }}</p>
          <div class="mt-2 flex items-center justify-end gap-2">
            <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
            <span class="text-white/70 text-xs font-bold uppercase tracking-tighter">System Online</span>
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
