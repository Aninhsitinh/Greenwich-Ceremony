<template>
  <div class="overflow-auto p-4 sm:p-6" style="max-height: 60vh;">
    <div :style="`transform: scale(${zoom}); transform-origin: top center; transition: transform 0.2s ease;`">

      <!-- Stage -->
      <div class="mb-8">
        <div class="bg-gradient-to-r from-[#003087] via-[#0052CC] to-[#003087] text-white text-center py-4 rounded-2xl shadow-navy-lg relative overflow-hidden">
          <div class="absolute inset-0 bg-white/5"></div>
          <span class="material-symbols-outlined text-4xl mb-1 opacity-80 block">stage</span>
          <p class="font-black text-lg tracking-[0.25em] uppercase">{{ $t('student.stage', 'Stage / Podium') }}</p>
        </div>
        <!-- Stage connector arrows -->
        <div class="flex justify-center mt-2 mb-1">
          <div class="flex gap-6 text-[#003087]/40 dark:text-blue-600/40">
            <span class="material-symbols-outlined">arrow_downward</span>
            <span class="material-symbols-outlined">arrow_downward</span>
            <span class="material-symbols-outlined">arrow_downward</span>
          </div>
        </div>
      </div>

      <!-- Sections -->
      <div v-if="sections.length === 0" class="text-center py-10 text-gray-400">
        <span class="material-symbols-outlined text-5xl block mb-2">event_seat</span>
        <p class="font-semibold">{{ $t('staff.seat_view.no_seat_data', 'No seat data available') }}</p>
      </div>

      <div v-else class="space-y-6">
        <div v-for="section in sections" :key="section.name" class="relative">
          <!-- Section Label -->
          <div class="flex items-center gap-3 mb-3">
            <div class="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
            <span class="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em] px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
              {{ section.name }}
            </span>
            <div class="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
          </div>

          <!-- Seat Grid -->
          <div class="grid gap-1.5 mx-auto" :style="{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))`, maxWidth: `${section.columns * 42}px` }">
            <div
              v-for="seat in section.seats"
              :key="seat.id || seat.number"
              @click="!readonly && $emit('select-seat', seat)"
              :title="getSeatTitle(seat)"
              :class="getSeatClass(seat)"
            >
              <span class="material-symbols-outlined text-[14px] leading-none">
                {{ seat.status === 'booked' ? 'person' : 'event_seat' }}
              </span>
              <span class="mt-0.5 leading-none">{{ seat.number }}</span>

              <!-- Tooltip on hover for booked seats (Admin/Staff mode only) -->
              <div v-if="!readonly && seat.status === 'booked'" class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 pointer-events-none">
                <div class="bg-gray-900 dark:bg-gray-700 text-white text-[10px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap shadow-xl">
                  {{ seat.guestName || seat.studentName || 'Occupied' }}
                  <div class="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  sections: {
    type: Array,
    required: true
  },
  zoom: {
    type: Number,
    default: 1
  },
  selectedSeatId: {
    type: String,
    default: null
  },
  highlightSeatNumbers: {
    type: Array,
    default: () => []
  },
  readonly: {
    type: Boolean,
    default: false
  }
});

defineEmits(['select-seat']);

const getSeatTitle = (seat) => {
  if (props.readonly) {
    if (props.highlightSeatNumbers.includes(seat.number)) {
      return seat.guestName ? `${seat.guestName}` : `Your Seat (${seat.number})`;
    }
    return `Seat ${seat.number}`;
  }
  
  return seat.status === 'booked' ? `${seat.guestName || seat.studentName || 'Occupied'}` : `Seat ${seat.number} — Available`;
};

const getSeatClass = (seat) => {
  const baseClass = 'aspect-square rounded-lg flex flex-col items-center justify-center text-[9px] font-bold transition-all duration-200 relative group ';
  const cursorClass = props.readonly ? 'cursor-default' : 'cursor-pointer';
  
  // Student view (Readonly Mode)
  if (props.readonly) {
    const isHighlighted = props.highlightSeatNumbers.includes(seat.number);
    
    if (isHighlighted) {
      const isStudentSeat = seat.seatType === 'student';
      if (isStudentSeat) {
        return baseClass + 'bg-gradient-to-br from-orange-400 to-orange-600 border border-orange-300 shadow-[0_0_12px_#f97316] text-white scale-110 z-10 animate-pulse-slow';
      } else {
        return baseClass + 'bg-gradient-to-br from-purple-500 to-fuchsia-600 border border-purple-300 shadow-[0_0_12px_#a855f7] text-white scale-110 z-10 animate-pulse-slow';
      }
    }
    
    // Not highlighted but occupied/available
    if (seat.status === 'booked') {
      return baseClass + 'bg-gray-300 dark:bg-gray-800 text-gray-500 dark:text-gray-600 opacity-50';
    }
    return baseClass + 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-700/50 dark:text-cyan-400/30';
  }

  // Admin/Staff view
  if (seat.status === 'booked') {
    return baseClass + cursorClass + ' bg-[#003087] text-white shadow-sm';
  } else if (seat.status === 'reserved') {
    return baseClass + cursorClass + ' bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-2 border-amber-400 hover:scale-105';
  } else if (props.selectedSeatId === seat.id) {
    return baseClass + cursorClass + ' bg-gradient-to-br from-[#003087] to-[#0052CC] text-white scale-110 shadow-navy ring-2 ring-[#003087]/50';
  } else {
    return baseClass + cursorClass + ' bg-gray-100 dark:bg-gray-700/60 text-gray-500 dark:text-gray-400 hover:bg-[#003087]/10 hover:text-[#003087] dark:hover:bg-blue-900/30 dark:hover:text-blue-400 hover:scale-105 border border-transparent hover:border-[#003087]/30';
  }
};
</script>
