<template>
  <div class="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center shadow-sm z-10">
    <div class="flex items-center gap-3">
      <div class="relative">
        <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
          {{ selectedStudent?.fullName?.charAt(0).toUpperCase() }}
        </div>
        <!-- Online Status Dot -->
        <div 
          class="absolute bottom-0 right-0 w-3 h-3 border-2 border-white dark:border-gray-800 rounded-full"
          :class="isStudentOnline ? 'bg-green-500' : 'bg-gray-400'"
        ></div>
      </div>
      <div>
        <h3 class="font-bold text-gray-900 dark:text-white">{{ selectedStudent?.fullName }}</h3>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          <span :class="isStudentOnline ? 'text-green-500 font-medium' : ''">{{ isStudentOnline ? 'Online' : 'Offline' }}</span> • {{ selectedStudent?.studentId }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  selectedStudent: {
    type: Object,
    default: null
  },
  isStudentOnline: {
    type: Boolean,
    required: true
  }
});
</script>
