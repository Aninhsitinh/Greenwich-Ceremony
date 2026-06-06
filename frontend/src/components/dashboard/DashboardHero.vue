<template>
  <div class="relative overflow-hidden rounded-[2.5rem] border border-gray-200/60 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-6 sm:p-8 lg:p-10 group transition-all duration-500">
    <!-- SVG Technical/Digital Grid overlay -->
    <div class="absolute inset-0 opacity-[0.03] pointer-events-none -z-10 bg-[radial-gradient(#003087_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
    
    <!-- Dynamic Glowing Ambient Orbs -->
    <div class="absolute -right-16 -top-16 w-80 h-80 bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-[90px] pointer-events-none group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-1000"></div>
    <div class="absolute -left-16 -bottom-16 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-[90px] pointer-events-none group-hover:scale-110 transition-transform duration-1000" style="animation-delay: 2s"></div>

    <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-6 relative z-10">
      <div class="flex-1 space-y-6">
        <!-- Header Logo Group -->
        <div class="flex items-center gap-3 sm:gap-5">
          <div class="w-12 h-12 sm:w-16 sm:h-16 p-2 sm:p-3 bg-white/50 dark:bg-slate-800/50 border border-white/60 dark:border-white/5 rounded-[1.25rem] shadow-sm dark:shadow-xl transition-transform hover:scale-105 duration-300 backdrop-blur-md">
            <img 
              src="@/assets/images/Logo Greenwich Light.webp" 
              alt="Greenwich" 
              class="w-full h-full object-contain dark:hidden"
            />
            <img 
              src="@/assets/images/logo Greenwich Dark.webp" 
              alt="Greenwich" 
              class="w-full h-full object-contain hidden dark:block"
            />
          </div>
          <div class="h-8 w-px bg-gray-300/50 dark:bg-white/15"></div>
          <div class="px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 backdrop-blur-sm flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-[#003087] dark:bg-blue-400 animate-pulse"></span>
            <span class="text-[10px] font-black text-[#003087] dark:text-blue-300 uppercase tracking-[0.15em]">{{ $t('student.active_registration') }}</span>
          </div>
        </div>
        
        <!-- Welcome Messages -->
        <div class="space-y-2">
          <h1 class="text-2xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
            {{ $t('student.welcome') }}, <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#003087] to-indigo-600 dark:from-blue-300 dark:to-indigo-300">{{ displayName || 'Student' }}</span>!
          </h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm sm:text-base md:text-lg font-medium tracking-wide flex items-center gap-2">
            <span class="material-symbols-outlined text-[#003087] dark:text-blue-400 text-sm">school</span>
            {{ $t('student.graduation_ceremony') }} {{ ceremonyYear }}
          </p>
        </div>
        
        <!-- Progress Tracker (Glass Capsule) -->
        <div class="max-w-full sm:max-w-md bg-white/50 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 p-4 sm:p-5 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] backdrop-blur-2xl">
          <div class="flex justify-between items-center mb-3">
            <span class="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">{{ $t('student.journey_progress') }}</span>
            <span class="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-[#003087] dark:text-blue-300 text-xs font-bold border border-blue-100 dark:border-blue-500/20 font-mono">
              {{ completedTasks }}/{{ totalTasks }} {{ $t('student.steps') }}
            </span>
          </div>
          <div class="h-2.5 rounded-full bg-gray-200/50 dark:bg-slate-800/50 overflow-hidden relative">
            <div 
              class="h-full bg-gradient-to-r from-[#003087] to-blue-500 dark:from-blue-500 dark:to-cyan-400 shadow-[0_0_12px_rgba(0,48,135,0.4)] transition-all duration-1000 ease-out relative"
              :style="{ width: progressPercentage + '%' }"
            >
              <div v-if="progressPercentage > 0" class="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full filter blur-[2px] opacity-80 animate-pulse"></div>
            </div>
          </div>
          <div class="flex items-center justify-between mt-3">
             <p class="text-xs font-black text-[#003087] dark:text-blue-300">{{ progressPercentage }}% {{ $t('student.complete') }}</p>
             <span class="text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest italic">{{ $t('student.road_to_graduation') }}</span>
          </div>
        </div>
      </div>
      
      <!-- Countdown (Gilded Premium Widget) -->
      <div class="p-6 rounded-3xl bg-white/50 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-2xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] w-full sm:w-auto sm:min-w-[240px] transition-all duration-500 hover:bg-white/70 dark:hover:bg-white/[0.08] hover:border-blue-500/30 text-center">
        <p class="text-[10px] uppercase tracking-[0.25em] mb-4 font-black text-gray-500 dark:text-gray-400">{{ $t('student.ceremony_in') }}</p>
        
        <div class="grid grid-cols-3 gap-3 mb-5">
          <div class="space-y-1">
            <div class="text-3xl font-black text-gray-900 dark:text-white font-mono tracking-tight">{{ countdown.days }}</div>
            <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.days') }}</p>
          </div>
          <div class="space-y-1">
            <div class="text-3xl font-black text-gray-900 dark:text-white font-mono tracking-tight">{{ countdown.hours }}</div>
            <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.hours') }}</p>
          </div>
          <div class="space-y-1">
            <div class="text-3xl font-black text-gray-900 dark:text-white font-mono tracking-tight">{{ countdown.mins }}</div>
            <p class="text-[8px] uppercase tracking-widest text-gray-400 font-black">{{ $t('student.mins') }}</p>
          </div>
        </div>
        
        <div class="pt-4 border-t border-gray-200/50 dark:border-white/10 flex items-center justify-center gap-3">
          <div class="relative flex h-2.5 w-2.5">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#003087] dark:bg-blue-500 shadow-[0_0_8px_rgba(0,48,135,0.5)] dark:shadow-[0_0_8px_#3b82f6]"></span>
          </div>
          <span class="text-[11px] font-black text-gray-800 dark:text-gray-200 tracking-widest uppercase">
            {{ ceremonyDate ? new Date(ceremonyDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }) : 'MAR 13' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { removeVietnameseTones } from '@/utils/helpers';

const props = defineProps({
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

const { locale } = useI18n();

const displayName = computed(() => {
  const name = props.user?.fullName || '';
  if (locale.value === 'en') {
    return removeVietnameseTones(name);
  }
  return name;
});
</script>

<style scoped>
@keyframes pulse-slow {
  0%, 100% { opacity: 0.8; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.03); }
}
.animate-pulse-slow {
  animation: pulse-slow 4s ease-in-out infinite;
}

.hero-container {
  border: 1px solid rgba(34, 211, 238, 0.20);
  box-shadow: 0 0 25px rgba(34, 211, 238, 0.10);
  animation: glow-pulse-light 4s ease-in-out infinite;
}

:global(.dark) .hero-container {
  border: 1px solid rgba(34, 211, 238, 0.15);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
  animation: glow-pulse-dark 4s ease-in-out infinite;
}

@keyframes glow-pulse-light {
  0%, 100% {
    box-shadow: 0 0 20px rgba(34, 211, 238, 0.10);
    border-color: rgba(34, 211, 238, 0.15);
  }
  50% {
    box-shadow: 0 0 35px rgba(34, 211, 238, 0.20);
    border-color: rgba(34, 211, 238, 0.25);
  }
}

@keyframes glow-pulse-dark {
  0%, 100% {
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 20px rgba(34, 211, 238, 0.05);
    border-color: rgba(34, 211, 238, 0.1);
  }
  50% {
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 35px rgba(34, 211, 238, 0.18);
    border-color: rgba(34, 211, 238, 0.25);
  }
}
</style>
