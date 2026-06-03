<template>
  <div class="hero-container relative overflow-hidden rounded-[2.5rem] bg-white dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-black">
    <!-- Animated Background Mesh (Slate Gradient in Light / Graphite Slate Gradient in Dark) -->
    <div class="absolute inset-0 bg-white dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-black animate-mesh opacity-95 -z-20"></div>
    <div class="absolute inset-0 opacity-5 dark:opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay -z-10"></div>
    
    <!-- Cosmic Constellation Watermark in Background -->
    <div class="absolute top-10 right-20 w-60 h-60 text-cyan-500/10 dark:text-cyan-500/5 pointer-events-none -z-15">
      <svg viewBox="0 0 100 100" class="w-full h-full stroke-current fill-none stroke-[0.4]" stroke-dasharray="2,3">
        <circle cx="10" cy="40" r="1.5" class="fill-current"/>
        <circle cx="30" cy="20" r="1.5" class="fill-current"/>
        <circle cx="50" cy="50" r="1.5" class="fill-current"/>
        <circle cx="70" cy="25" r="1.5" class="fill-current"/>
        <circle cx="90" cy="60" r="1.5" class="fill-current"/>
        <line x1="10" y1="40" x2="30" y2="20"/>
        <line x1="30" y1="20" x2="50" y2="50"/>
        <line x1="50" y1="50" x2="70" y2="25"/>
        <line x1="70" y1="25" x2="90" y2="60"/>
      </svg>
    </div>
    
    <!-- Decorative Glowing Orbs -->
    <div class="absolute top-[-30%] right-[-10%] w-96 h-96 bg-cyan-500/10 dark:bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none"></div>
    <div class="absolute bottom-[-30%] left-[-10%] w-96 h-96 bg-sky-500/10 dark:bg-sky-500/5 rounded-full blur-[100px] pointer-events-none"></div>

    <div class="relative z-10 p-4 sm:p-6 lg:p-8 flex items-start justify-between flex-wrap gap-4 sm:gap-6 lg:gap-8">
      <div class="flex-1 space-y-6">
        <!-- Header Logo Group -->
        <div class="flex items-center gap-3 sm:gap-5">
          <div class="w-10 h-10 sm:w-14 sm:h-14 p-2 sm:p-2.5 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 rounded-2xl shadow-sm dark:shadow-xl transition-transform hover:scale-105 duration-300">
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
          <div class="h-8 w-px bg-slate-200 dark:bg-white/15"></div>
          <div class="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 backdrop-blur-sm flex items-center gap-2 shadow-[0_0_15px_rgba(34,211,238,0.15)]">
            <span class="w-2.5 h-2.5 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-pulse"></span>
            <span class="text-[10px] font-black text-cyan-600 dark:text-cyan-300 uppercase tracking-[0.15em]">{{ $t('student.active_registration') }}</span>
          </div>
        </div>
        
        <!-- Welcome Messages -->
        <div class="space-y-2">
          <h1 class="text-xl sm:text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {{ $t('student.welcome') }}, <span class="bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 via-sky-500 to-cyan-600 dark:from-cyan-300 dark:via-sky-200 dark:to-cyan-400 drop-shadow-[0_2px_10px_rgba(34,211,238,0.3)] dark:drop-shadow-[0_2px_10px_rgba(34,211,238,0.2)]">{{ displayName || 'Student' }}</span>!
          </h1>
          <p class="text-slate-600 dark:text-slate-400 text-sm sm:text-base md:text-xl font-medium tracking-wide">
            {{ $t('student.graduation_ceremony') }} {{ ceremonyYear }}
          </p>
        </div>
        
        <!-- Progress Tracker (Glass Capsule) -->
        <div class="max-w-full sm:max-w-md bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 p-3 sm:p-5 rounded-2xl shadow-xl backdrop-blur-md">
          <div class="flex justify-between items-center mb-3">
            <span class="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">{{ $t('student.journey_progress') }}</span>
            <span class="px-2.5 py-1 rounded-lg bg-cyan-500/15 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 text-xs font-bold border border-cyan-500/20 dark:border-cyan-500/15 font-mono">
              {{ completedTasks }}/{{ totalTasks }} {{ $t('student.steps') }}
            </span>
          </div>
          <div class="h-3 rounded-full bg-slate-950/40 dark:bg-slate-950 overflow-hidden relative border border-slate-800/30 dark:border-slate-900">
            <div 
              class="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-cyan-500 dark:from-cyan-400 dark:via-sky-500 dark:to-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.4)] dark:shadow-[0_0_12px_rgba(34,211,238,0.5)] transition-all duration-1000 ease-out relative"
              :style="{ width: progressPercentage + '%' }"
            >
              <!-- Glowing star indicator at the leading edge -->
              <div v-if="progressPercentage > 0" class="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full filter blur-[2px] opacity-80 animate-pulse"></div>
              <div v-if="progressPercentage > 0" class="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-cyan-400 dark:bg-cyan-200 rounded-full animate-ping"></div>
            </div>
          </div>
          <div class="flex items-center justify-between mt-3">
             <p class="text-xs font-black text-cyan-600 dark:text-cyan-300">{{ progressPercentage }}% {{ $t('student.complete') }}</p>
             <span class="text-[10px] text-slate-500 dark:text-slate-500 font-bold uppercase tracking-tighter italic">{{ $t('student.road_to_graduation') }}</span>
          </div>
        </div>
      </div>
      
      <!-- Countdown (Gilded Premium Widget) -->
      <div class="bg-slate-50 dark:bg-slate-900/40 border border-cyan-500/20 dark:border-cyan-500/10 text-center p-4 sm:p-6 lg:p-8 rounded-3xl w-full sm:w-auto sm:min-w-[200px] lg:min-w-[240px] shadow-[0_10px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_15px_35px_rgba(0,0,0,0.3)] hover:scale-[1.03] transition-all duration-500 backdrop-blur-md">
        <p class="text-[10px] uppercase tracking-[0.25em] mb-3 sm:mb-6 font-black text-cyan-600 dark:text-cyan-300/80">{{ $t('student.ceremony_in') }}</p>
        
        <div class="grid grid-cols-3 gap-2 sm:gap-4 mb-3 sm:mb-6">
          <div class="space-y-1">
            <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white dark:drop-shadow-[0_2px_8px_rgba(255,255,255,0.1)] font-mono">{{ countdown.days }}</div>
            <p class="text-[8px] uppercase tracking-widest text-slate-500 dark:text-slate-500 font-black">{{ $t('student.days') }}</p>
          </div>
          <div class="space-y-1">
            <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white dark:drop-shadow-[0_2px_8px_rgba(255,255,255,0.1)] font-mono">{{ countdown.hours }}</div>
            <p class="text-[8px] uppercase tracking-widest text-slate-500 dark:text-slate-500 font-black">{{ $t('student.hours') }}</p>
          </div>
          <div class="space-y-1">
            <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white dark:drop-shadow-[0_2px_8px_rgba(255,255,255,0.1)] font-mono">{{ countdown.mins }}</div>
            <p class="text-[8px] uppercase tracking-widest text-slate-500 dark:text-slate-500 font-black">{{ $t('student.mins') }}</p>
          </div>
        </div>
        
        <div class="pt-3 sm:pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-3">
          <div class="p-1.5 rounded-lg bg-cyan-500/20 dark:bg-cyan-500/10 border border-cyan-500/30 dark:border-cyan-500/20 text-cyan-600 dark:text-cyan-400">
            <span class="material-symbols-outlined text-lg">calendar_month</span>
          </div>
          <span class="text-sm font-black text-slate-900 dark:text-slate-200 tracking-wider">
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
