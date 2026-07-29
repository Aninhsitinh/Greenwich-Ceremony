<template>
  <div class="overflow-auto p-4 sm:p-6" style="max-height: 60vh;">
    <div class="flex flex-col items-center min-w-max mx-auto" :style="`transform: scale(${zoom}); transform-origin: top center; transition: transform 0.2s ease;`">

      <!-- Stage -->
      <div class="mb-8 w-full max-w-2xl">
        <div class="flex gap-4 justify-center mb-2">
          <div class="bg-[#0052CC] text-white text-center py-2 px-12 rounded-xl shadow-lg relative overflow-hidden flex-1 max-w-[200px]">
            <p class="font-black text-xs tracking-widest uppercase">{{ $t('student.stage', 'STAGE') }}</p>
          </div>
          <div class="bg-[#0052CC] text-white text-center py-2 px-12 rounded-xl shadow-lg relative overflow-hidden flex-1 max-w-[200px]">
            <p class="font-black text-xs tracking-widest uppercase">{{ $t('student.stage', 'STAGE') }}</p>
          </div>
        </div>
      </div>

      <!-- Sections -->
      <div v-if="sections.length === 0" class="text-center py-10 text-gray-400">
        <span class="material-symbols-outlined text-5xl block mb-2">event_seat</span>
        <p class="font-semibold">{{ $t('staff.seat_view.no_seat_data', 'No seat data available') }}</p>
      </div>

      <div v-else class="flex flex-nowrap items-start justify-center gap-1 sm:gap-2 pb-8">
        <div v-for="section in sections" :key="section.name" class="flex flex-col items-center">
          <!-- Seat Grid -->
          <div class="grid gap-[2px]" :style="{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))` }">
            <div
              v-for="seat in section.seats"
              :key="seat.id || seat.number"
              @click="!readonly && $emit('select-seat', seat)"
              :title="getSeatTitle(seat)"
              :class="getSeatClass(seat)"
            >
              <!-- No icon/number for ultra dense view -->
              <div v-if="!readonly && seat.status === 'booked'" class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                <div class="bg-gray-900 dark:bg-gray-700 text-white text-[10px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap shadow-xl">
                  {{ seat.guestName || seat.studentName || 'Occupied' }} ({{ seat.number }})
                  <div class="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Section Label -->
          <div class="mt-3 mb-1">
            <span class="text-[9px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">
              {{ section.name }}
            </span>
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
    if (seat.isGap) {
      return 'w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 rounded-sm invisible pointer-events-none';
    }

    const baseClass = 'w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 rounded-sm flex flex-col items-center justify-center transition-all duration-200 relative group ';
    const cursorClass = props.readonly ? 'cursor-default' : 'cursor-pointer';
    
    // Student view (Readonly Mode)
  if (props.readonly) {
    const isHighlighted = props.highlightSeatNumbers.includes(seat.number);
    
    if (isHighlighted) {
      const isStudentSeat = seat.seatType === 'student';
      if (isStudentSeat) {
        return baseClass + 'bg-gradient-to-br from-orange-400 to-orange-600 shadow-[0_0_8px_#f97316] z-10 scale-125 rounded ring-1 ring-orange-200 animate-pulse-slow';
      } else {
        return baseClass + 'bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-[0_0_8px_#a855f7] z-10 scale-125 rounded ring-1 ring-purple-200 animate-pulse-slow';
      }
    }
    
    // Not highlighted but occupied
    if (seat.status === 'booked') {
      return baseClass + 'bg-gray-500/40 dark:bg-gray-600/40 border border-gray-600/20';
    }
    // Available
    return baseClass + 'border border-gray-400/30 dark:border-gray-500/30';
  }

  // Admin/Staff view
  if (seat.status === 'booked') {
    return baseClass + cursorClass + ' bg-[#818cf8] dark:bg-indigo-500 shadow-sm border border-indigo-400/50';
  } else if (seat.status === 'reserved') {
    return baseClass + cursorClass + ' bg-amber-400 dark:bg-amber-500 border border-amber-300 hover:scale-110';
  } else if (props.selectedSeatId === seat.id) {
    return baseClass + cursorClass + ' bg-[#003087] text-white scale-125 shadow-lg ring-2 ring-[#003087]/50 rounded z-10';
  } else {
    return baseClass + cursorClass + ' border border-gray-300/50 dark:border-gray-600/50 hover:bg-[#003087]/20 hover:scale-110 hover:border-[#003087]/50';
  }
};
</script>
