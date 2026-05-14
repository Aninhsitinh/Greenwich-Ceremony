<template>
  <div class="floor-plan-container py-8 px-4">
    <!-- Stage -->
    <div class="stage-container mb-12">
      <div class="w-full h-16 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl flex items-center justify-center border-b-4 border-indigo-500 shadow-2xl relative overflow-hidden group">
        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
        <span class="text-white font-black uppercase tracking-[0.4em] text-xl relative z-10">{{ $t('student.stage') || 'STAGE' }}</span>
        <div class="absolute bottom-0 left-1/4 right-1/4 h-1 bg-indigo-400 blur-sm"></div>
      </div>
    </div>

    <!-- Seating Layout -->
    <div class="seating-grid grid grid-cols-3 gap-8 md:gap-12 relative">
      <!-- Left Sections (L1, L2) -->
      <div class="section-group flex flex-col gap-6">
        <div 
          v-for="section in ['L1', 'L2']" 
          :key="section"
          :class="['section-box p-4 rounded-2xl border-2 transition-all duration-500', 
            activeSection === section ? 'bg-indigo-500/10 border-indigo-500 shadow-glow' : 'bg-white/5 dark:bg-gray-800/40 border-white/10']"
        >
          <div class="flex justify-between items-center mb-3">
             <span class="text-[10px] font-black uppercase tracking-widest text-gray-500">{{ section }}</span>
             <span v-if="activeSection === section" class="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
          </div>
          <div class="grid grid-cols-4 gap-1.5">
            <div v-for="i in 16" :key="i" 
              class="w-full aspect-square rounded-sm transition-all duration-300"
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
          :class="['section-box p-4 rounded-2xl border-2 transition-all duration-500', 
            activeSection === section ? 'bg-emerald-500/10 border-emerald-500 shadow-glow' : 'bg-white/5 dark:bg-gray-800/40 border-white/10']"
        >
          <div class="flex justify-between items-center mb-3">
             <span class="text-[10px] font-black uppercase tracking-widest text-gray-500">{{ section }}</span>
             <span v-if="activeSection === section" class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          </div>
          <div class="grid grid-cols-5 gap-1.5">
            <div v-for="i in 20" :key="i" 
              class="w-full aspect-square rounded-sm transition-all duration-300"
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
          :class="['section-box p-4 rounded-2xl border-2 transition-all duration-500', 
            activeSection === section ? 'bg-indigo-500/10 border-indigo-500 shadow-glow' : 'bg-white/5 dark:bg-gray-800/40 border-white/10']"
        >
          <div class="flex justify-between items-center mb-3">
             <span class="text-[10px] font-black uppercase tracking-widest text-gray-500">{{ section }}</span>
             <span v-if="activeSection === section" class="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
          </div>
          <div class="grid grid-cols-4 gap-1.5">
            <div v-for="i in 16" :key="i" 
              class="w-full aspect-square rounded-sm transition-all duration-300"
              :class="getSeatClass(section, i)"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Legend -->
    <div class="mt-12 flex flex-wrap justify-center gap-6 p-4 rounded-2xl bg-white/5 dark:bg-gray-800/40 backdrop-blur-md border border-white/10">
      <div class="flex items-center gap-2">
        <div class="w-4 h-4 bg-indigo-600 rounded-sm shadow-glow"></div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Student Seat</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-4 h-4 bg-purple-600 rounded-sm shadow-glow"></div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Parent Seat</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-4 h-4 bg-gray-300 dark:bg-gray-700 rounded-sm"></div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-gray-500">Occupied</span>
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
      ? 'bg-indigo-600 shadow-glow animate-pulse' 
      : 'bg-purple-600 shadow-glow animate-pulse';
  }
  return 'bg-gray-200 dark:bg-gray-700/50 opacity-40 hover:opacity-100';
};
</script>

<style scoped>
.shadow-glow {
  box-shadow: 0 0 10px currentColor;
}
</style>
