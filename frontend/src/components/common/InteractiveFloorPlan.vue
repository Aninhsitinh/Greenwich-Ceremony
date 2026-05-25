<template>
  <div class="floor-plan-container py-8 px-4 relative" style="perspective: 1000px;">
    <!-- Stage with Neon LED Glow -->
    <div class="stage-container mb-16 px-2">
      <div class="w-full h-20 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl flex flex-col items-center justify-center border-t border-amber-500/40 border-b-[5px] border-amber-550 shadow-[0_15px_35px_rgba(245,158,11,0.25)] relative overflow-hidden group">
        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        <span class="text-amber-400 font-black uppercase tracking-[0.5em] text-xl relative z-10 drop-shadow-[0_0_10px_rgba(245,158,11,0.8)]">{{ $t('student.stage') || 'STAGE' }}</span>
        <div class="absolute bottom-0 left-1/10 right-1/10 h-1.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent blur-md"></div>
        
        <!-- Spotlight simulation -->
        <div class="absolute top-0 w-3/4 h-24 bg-gradient-to-b from-amber-500/5 to-transparent skew-x-12 -translate-x-16 pointer-events-none"></div>
        <div class="absolute top-0 w-3/4 h-24 bg-gradient-to-b from-amber-500/5 to-transparent -skew-x-12 translate-x-16 pointer-events-none"></div>
      </div>
    </div>

    <!-- Seating Layout in 3D perspective -->
    <div 
      class="seating-grid grid grid-cols-3 gap-2 sm:gap-6 md:gap-10 relative pb-4" 
      style="transform: rotateX(15deg); transform-style: preserve-3d;"
    >
      <!-- Left Sections (L1, L2) -->
      <div class="section-group flex flex-col gap-6">
        <div 
          v-for="section in ['L1', 'L2']" 
          :key="section"
          :class="['section-box p-2 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all duration-500 backdrop-blur-md', 
            activeSection === section ? 'bg-indigo-500/10 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.25)] scale-[1.03]' : 'bg-white/5 dark:bg-slate-900/40 border-white/10 dark:border-white/5']"
        >
          <div class="flex justify-between items-center mb-3">
             <span class="text-[10px] font-black uppercase tracking-widest text-indigo-400/80">{{ section }}</span>
             <span v-if="activeSection === section" class="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1] animate-ping"></span>
          </div>
          <div class="grid grid-cols-4 gap-0.5 sm:gap-1.5">
            <div v-for="i in 16" :key="i" 
              class="w-full aspect-square rounded transition-all duration-300"
              :class="getSeatClass(section, i)"
            ></div>
          </div>
        </div>
      </div>

      <!-- Center Sections (CL, CR) -->
      <div class="section-group flex flex-col gap-6">
        <div 
          v-for="section in ['CL', 'CR']" 
          :key="section"
          :class="['section-box p-2 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all duration-500 backdrop-blur-md', 
            activeSection === section ? 'bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.25)] scale-[1.03]' : 'bg-white/5 dark:bg-slate-900/40 border-white/10 dark:border-white/5']"
        >
          <div class="flex justify-between items-center mb-3">
             <span class="text-[10px] font-black uppercase tracking-widest text-emerald-400/80">{{ section }}</span>
             <span v-if="activeSection === section" class="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-ping"></span>
          </div>
          <div class="grid grid-cols-5 gap-0.5 sm:gap-1.5">
            <div v-for="i in 20" :key="i" 
              class="w-full aspect-square rounded transition-all duration-300"
              :class="getSeatClass(section, i)"
            ></div>
          </div>
        </div>
      </div>

      <!-- Right Sections (R1, R2) -->
      <div class="section-group flex flex-col gap-6">
        <div 
          v-for="section in ['R1', 'R2']" 
          :key="section"
          :class="['section-box p-2 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all duration-500 backdrop-blur-md', 
            activeSection === section ? 'bg-indigo-500/10 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.25)] scale-[1.03]' : 'bg-white/5 dark:bg-slate-900/40 border-white/10 dark:border-white/5']"
        >
          <div class="flex justify-between items-center mb-3">
             <span class="text-[10px] font-black uppercase tracking-widest text-indigo-400/80">{{ section }}</span>
             <span v-if="activeSection === section" class="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1] animate-ping"></span>
          </div>
          <div class="grid grid-cols-4 gap-0.5 sm:gap-1.5">
            <div v-for="i in 16" :key="i" 
              class="w-full aspect-square rounded transition-all duration-300"
              :class="getSeatClass(section, i)"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Section Tooltip Info -->
    <div v-if="activeSection" class="mt-8 p-4 rounded-2xl bg-slate-900/90 dark:bg-slate-950/80 border border-amber-500/20 text-center shadow-lg transition-all duration-500">
      <p class="text-xs text-amber-400 font-black uppercase tracking-widest mb-1">Row Info: Section {{ activeSection }}</p>
      <p class="text-xs text-gray-300 font-medium leading-relaxed">
        <span v-if="activeSection.startsWith('L') || activeSection.startsWith('R')">
          🏛️ Assigned area for parents & guests. Stage distance is approx. 12-18m with wide sightlines.
        </span>
        <span v-else>
          🎓 Central Zone for graduands. Directly facing the main stage (approx. 5-10m) for optimum photography.
        </span>
      </p>
    </div>

    <!-- Legend -->
    <div class="mt-8 flex flex-wrap justify-center gap-6 p-4 rounded-2xl bg-white/5 dark:bg-slate-900/30 backdrop-blur-md border border-white/10 dark:border-white/5">
      <div class="flex items-center gap-2">
        <div class="w-4 h-4 bg-gradient-to-br from-orange-400 to-orange-600 rounded border border-orange-300 shadow-[0_0_8px_#f97316]"></div>
        <span class="text-[10px] font-black uppercase tracking-wider text-gray-400">Student Seat</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-4 h-4 bg-gradient-to-br from-amber-400 to-amber-600 rounded border border-amber-300 shadow-[0_0_8px_#f59e0b]"></div>
        <span class="text-[10px] font-black uppercase tracking-wider text-gray-400">Parent Seat</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-4 h-4 bg-cyan-500/10 border border-cyan-500/40 rounded"></div>
        <span class="text-[10px] font-black uppercase tracking-wider text-gray-400">Available</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-4 h-4 bg-slate-200 dark:bg-gray-800 opacity-40 rounded"></div>
        <span class="text-[10px] font-black uppercase tracking-wider text-gray-400">Occupied</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  mySeats: {
    type: Array,
    default: () => []
  }
});

const activeSection = computed(() => {
  if (props.mySeats.length === 0) return null;
  return props.mySeats[0].seatNumber.split('-')[0];
});

const getSeatClass = (section, index) => {
  const isMine = props.mySeats.find(s => s.seatNumber === `${section}-${index}`);
  if (isMine) {
    return isMine.seatType === 'student' 
      ? 'bg-gradient-to-br from-orange-400 to-orange-600 border border-orange-300 shadow-[0_0_12px_#f97316] animate-pulse scale-110 z-10' 
      : 'bg-gradient-to-br from-amber-400 to-amber-600 border border-amber-300 shadow-[0_0_12px_#f59e0b] animate-pulse scale-110 z-10';
  }
  
  // Fake seat occupied mapping based on simple deterministic index to look full/dynamic
  const isOccupied = (index % 3 === 0 || index % 7 === 1);
  if (isOccupied) {
    return 'bg-slate-300 dark:bg-gray-800/60 border border-slate-400/5 opacity-30';
  }
  return 'bg-cyan-500/10 border border-cyan-550/20 shadow-[0_0_5px_rgba(6,182,212,0.1)] hover:bg-cyan-500/30 hover:shadow-[0_0_10px_rgba(6,182,212,0.35)] hover:scale-105 cursor-pointer';
};
</script>

<style scoped>
.floor-plan-container {
  transform-style: preserve-3d;
}
</style>
