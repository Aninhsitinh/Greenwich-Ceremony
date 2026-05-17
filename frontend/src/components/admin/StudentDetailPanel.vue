<template>
  <div class="flex flex-col w-full lg:flex-1 h-full overflow-hidden bg-white dark:bg-gray-900 border-l border-gray-100 dark:border-gray-800">
    <!-- Panel Header -->
    <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 flex-shrink-0">
      <button 
        @click="$emit('close')"
        class="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
      >
        <span class="material-symbols-outlined">arrow_back</span>
      </button>
      <h2 class="font-bold text-gray-900 dark:text-white text-lg flex-1">Student Detail</h2>
      <button 
        @click="$emit('close')"
        class="hidden lg:flex p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
      >
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>

    <!-- Panel Content -->
    <div class="flex-1 overflow-y-auto p-6 space-y-5">
      <!-- Profile Card -->
      <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-2xl p-6 text-white shadow-navy">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white font-black text-2xl">
            {{ student.fullName?.charAt(0) || '?' }}
          </div>
          <div class="min-w-0">
            <h3 class="text-xl font-black truncate">{{ student.fullName }}</h3>
            <p class="text-white/70 text-sm truncate">{{ student.studentId }}</p>
            <p class="text-white/70 text-sm truncate">{{ student.email }}</p>
          </div>
        </div>
      </div>

      <!-- Info Grid -->
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Major</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm truncate">{{ student.major || 'N/A' }}</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Class Of</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm">{{ student.classOf || 'N/A' }}</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Phone</p>
          <p class="font-bold text-gray-900 dark:text-white text-sm truncate">{{ student.phone || 'N/A' }}</p>
        </div>
        <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
          <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Account Status</p>
          <Badge :variant="student.status === 'active' ? 'success' : 'default'">
            {{ student.status || 'N/A' }}
          </Badge>
        </div>
      </div>

      <!-- Registration Status -->
      <div class="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 space-y-3">
        <h4 class="font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span class="material-symbols-outlined text-[#003087] dark:text-blue-400">how_to_reg</span>
          Registration Info
        </h4>
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-600 dark:text-gray-400">Registration Status</span>
          <span :class="[
            'text-xs font-bold px-3 py-1 rounded-full',
            student.journeyRegistrationCompleted 
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
          ]">
            {{ student.journeyRegistrationCompleted ? '✓ Registered' : 'Not Registered' }}
          </span>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col gap-2 pt-2">
        <button
          @click="$emit('edit', student)"
          class="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#003087] text-white font-bold text-sm hover:bg-[#0052CC] transition-colors shadow-navy"
        >
          <span class="material-symbols-outlined text-lg">edit</span>
          Edit Student
        </button>
        <button
          @click="$emit('delete', student)"
          class="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-200 dark:border-red-800"
        >
          <span class="material-symbols-outlined text-lg">delete</span>
          Delete Student
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import Badge from '@/components/common/Badge.vue';

defineProps({
  student: {
    type: Object,
    required: true
  }
});

defineEmits(['close', 'edit', 'delete']);
</script>
