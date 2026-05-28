<template>
  <div class="sticky top-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl border-b border-gray-100 dark:border-gray-800 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm">
    <div class="flex items-center gap-4">
      <h1 class="hidden sm:flex text-xl font-black text-gray-900 dark:text-white items-center gap-2">
        <span class="material-symbols-outlined text-indigo-600">event_seat</span>
        {{ $t('staff.seat_management', 'Seat Management') }}
      </h1>
      <div v-if="isConnected" class="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200">
        <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
        <span class="text-xs font-bold text-emerald-700">{{ $t('staff.live', 'Live') }}</span>
      </div>
    </div>
    <div class="flex items-center gap-2">
      <!-- Assign Seats button -->
      <button @click="$emit('open-assign')" class="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm">
        <span class="material-symbols-outlined text-base">add_circle</span>
        {{ $t('staff.seat_view.assign_seats', 'Assign Seats') }}
      </button>
      <div class="hidden md:flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        <button @click="$emit('update:zoom', Math.max(0.3, +(zoom - 0.1).toFixed(1)))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">−</button>
        <span class="text-xs font-bold text-gray-500 w-10 text-center">{{ Math.round(zoom * 100) }}%</span>
        <button @click="$emit('update:zoom', Math.min(1.5, +(zoom + 0.1).toFixed(1)))" class="w-8 h-8 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600 transition-all font-bold text-lg flex items-center justify-center">+</button>
      </div>
      <button @click="$emit('refresh')" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" :title="$t('common.refresh', 'Refresh')">
        <span class="material-symbols-outlined text-gray-600 dark:text-gray-300" :class="{ 'animate-spin': isLoading }">refresh</span>
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  isConnected: {
    type: Boolean,
    required: true
  },
  zoom: {
    type: Number,
    required: true
  },
  isLoading: {
    type: Boolean,
    required: true
  }
});

defineEmits(['open-assign', 'update:zoom', 'refresh']);
</script>
