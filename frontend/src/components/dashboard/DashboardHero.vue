<template>
  <div class="glass-card relative overflow-hidden group border-none">
    <!-- Animated Background Mesh -->
    <div class="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-purple-900/40 to-pink-900/40 animate-mesh opacity-40"></div>
    <div class="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] dark:mix-blend-overlay"></div>
    
    <div class="relative z-10 p-8 flex items-start justify-between flex-wrap gap-8">
      <div class="flex-1 space-y-6">
        <!-- Header Group -->
        <div class="flex items-center gap-5">
          <div class="w-14 h-14 p-2 bg-white rounded-2xl shadow-premium">
            <img 
              src="@/assets/images/Icon-Truong-Dai-hoc-Greenwich-Viet-Nam.webp" 
              alt="Greenwich" 
              class="w-full h-full object-contain"
            />
          </div>
          <div class="h-10 w-px bg-white/20"></div>
          <div class="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 backdrop-blur-sm flex items-center gap-2 shadow-glow">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="text-[10px] font-black text-emerald-500 uppercase tracking-[0.1em]">{{ $t('student.active_registration') }}</span>
          </div>
        </div>
        
        <div class="space-y-2">
          <h1 class="text-4xl md:text-5xl font-black text-black dark:text-white tracking-tight">
            {{ $t('student.welcome') }}, <span class="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">{{ user?.fullName || 'Student' }}</span>!
          </h1>
          <p class="text-gray-600 dark:text-gray-400 text-xl font-medium">{{ $t('student.graduation_ceremony') }} {{ ceremonyYear }}</p>
        </div>
        
        <!-- Progress Tracker -->
        <div class="max-w-md glass p-5 rounded-2xl border-white/50 dark:border-white/5 shadow-premium">
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">{{ $t('student.journey_progress') }}</span>
            <span class="px-2 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold">
              {{ completedTasks }}/{{ totalTasks }} Steps
            </span>
          </div>
          <div class="h-3 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden relative">
            <div 
              class="h-full bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 shadow-glow transition-all duration-1000 ease-out"
              :style="{ width: progressPercentage + '%' }"
            ></div>
          </div>
          <div class="flex items-center justify-between mt-3">
             <p class="text-xs font-bold text-black dark:text-white">{{ progressPercentage }}% {{ $t('student.complete') }}</p>
             <span class="text-[10px] text-gray-400 font-medium uppercase tracking-tighter italic">Almost there!</span>
          </div>
        </div>
      </div>
      
      <!-- Countdown (Premium Style) -->
      <div class="glass p-8 rounded-3xl border-white/60 dark:border-white/5 text-center min-w-[240px] shadow-glow transform hover:scale-105 transition-transform duration-500">
        <p class="text-[10px] uppercase tracking-[0.3em] mb-6 font-black text-blue-600 dark:text-blue-400">{{ $t('student.ceremony_in') }}</p>
        <div class="grid grid-cols-3 gap-4 mb-6">
          <div class="space-y-1">
            <div class="text-3xl font-black text-black dark:text-white">{{ countdown.days }}</div>
            <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.days') }}</p>
          </div>
          <div class="space-y-1">
            <div class="text-3xl font-black text-black dark:text-white">{{ countdown.hours }}</div>
            <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.hours') }}</p>
          </div>
          <div class="space-y-1">
            <div class="text-3xl font-black text-black dark:text-white">{{ countdown.mins }}</div>
            <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.mins') }}</p>
          </div>
        </div>
        <div class="pt-5 border-t border-gray-100 dark:border-white/10 flex items-center justify-center gap-3">
            <div class="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <span class="material-symbols-outlined text-blue-600 text-lg">calendar_month</span>
            </div>
            <span class="text-sm font-black text-black dark:text-white tracking-widest">
              {{ ceremonyDate ? new Date(ceremonyDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }) : 'MAR 13' }}
            </span>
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
  countdown: {
    type: Object,
    required: true
  },
  progressPercentage: {
    type: Number,
    required: true
  },
  completedTasks: {
    type: Number,
    required: true
  },
  totalTasks: {
    type: Number,
    required: true
  },
  ceremonyYear: {
    type: [String, Number],
    required: true
  },
  ceremonyDate: {
    type: String,
    default: null
  }
});
</script>
