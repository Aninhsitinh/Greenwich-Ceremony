<template>
  <!-- Legend -->
  <div class="px-6 py-4 border-b border-gray-200/50 dark:border-white/5 flex flex-wrap items-center justify-between gap-4 bg-white/40 dark:bg-white/[0.02] backdrop-blur-md relative z-10">
    <div class="flex items-center gap-2 text-sm font-black text-gray-800 dark:text-white uppercase tracking-widest">
      <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">grid_view</span>
      {{ $t('staff.seat_view.hall_map_drag', 'Hall Map — Drag to rearrange seats') }}
    </div>
    <div class="flex flex-wrap gap-4 text-xs font-semibold text-gray-500">
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded border-2 border-gray-300 dark:border-gray-600 bg-white/50 dark:bg-white/5 backdrop-blur-sm"></div>{{ $t('staff.seat_view.available', 'Available') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-[#003087] dark:bg-blue-500 shadow-sm shadow-blue-900/30"></div>{{ $t('staff.seat_view.student_zone_label', 'Student (CL/CR)') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-purple-600 dark:bg-purple-500 shadow-sm shadow-purple-900/30"></div>{{ $t('staff.seat_view.parent_assigned_label', 'Parent (assigned)') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-purple-100/50 dark:bg-purple-900/20 border border-purple-300 dark:border-purple-700 backdrop-blur-sm"></div>{{ $t('staff.seat_view.parent_zone_label', 'Parent Zone (L/R)') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-amber-300 border border-amber-400 shadow-sm"></div>{{ $t('staff.seat_view.drag_target', 'Drag Target') }}</div>
    </div>
  </div>
</template>

<script setup>
// Pure presentation
</script>
