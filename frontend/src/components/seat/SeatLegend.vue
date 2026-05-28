<template>
  <!-- Legend -->
  <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-gray-800">
    <div class="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-white">
      <span class="material-symbols-outlined text-indigo-500">grid_view</span>
      {{ $t('staff.seat_view.hall_map_drag', 'Hall Map — Drag to rearrange seats') }}
    </div>
    <div class="flex flex-wrap gap-4 text-xs font-semibold text-gray-500">
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded border-2 border-gray-300 bg-white dark:bg-gray-700"></div>{{ $t('staff.seat_view.available', 'Available') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-indigo-500"></div>{{ $t('staff.seat_view.student_zone_label', 'Student (CL/CR)') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-purple-500"></div>{{ $t('staff.seat_view.parent_assigned_label', 'Parent (assigned)') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-purple-100 dark:bg-purple-900/40 border border-purple-300"></div>{{ $t('staff.seat_view.parent_zone_label', 'Parent Zone (L/R)') }}</div>
      <div class="flex items-center gap-1.5"><div class="w-4 h-4 rounded bg-amber-300 border border-amber-400"></div>{{ $t('staff.seat_view.drag_target', 'Drag Target') }}</div>
    </div>
  </div>
</template>

<script setup>
// Pure presentation
</script>
