<template>
  <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 md:p-6 shadow-lg">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <h2 class="text-xl font-bold text-gray-900 dark:text-white">{{ $t('staff.all_students', 'All Students') }}</h2>
      <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <input type="file" ref="studentImportInput" class="hidden" accept=".xlsx, .xls" @change="onFileChange">
        <button 
          @click="$emit('export')"
          :disabled="exporting"
          class="px-4 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
        >
          <span v-if="exporting" class="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></span>
          <span class="material-symbols-outlined text-lg" v-else>download</span>
          {{ $t('staff.export', 'Export') }}
        </button>
        <button 
          @click="studentImportInput.click()"
          :disabled="importing"
          class="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-indigo-500/30 transition-all flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
        >
          <span v-if="importing" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          <span class="material-symbols-outlined text-lg" v-else>upload_file</span>
          {{ $t('staff.import_excel', 'Import Excel') }}
        </button>
        <span class="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-sm font-bold w-fit whitespace-nowrap">
          {{ students.length }} {{ $t('staff.students', 'students') }}
        </span>
      </div>
    </div>

    <div v-if="loading" class="text-center py-16">
      <div class="inline-block w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mb-4"></div>
      <p class="text-gray-500 font-medium">{{ $t('staff.loading_students', 'Loading students...') }}</p>
    </div>

    <div v-else-if="students.length === 0" class="text-center py-16">
      <span class="material-symbols-outlined text-8xl text-gray-300 mb-4">person_off</span>
      <p class="text-gray-500 font-medium text-lg">{{ $t('staff.no_students_found', 'No students found') }}</p>
    </div>

    <div v-else>
      <!-- Grid View for Modern Look -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div 
          v-for="student in students" 
          :key="student.id"
          class="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 p-6 border-2 border-gray-200 dark:border-gray-600 hover:border-emerald-400 dark:hover:border-emerald-500 transition-all duration-300 hover:shadow-xl cursor-pointer"
        >
          <!-- Gradient Overlay on Hover -->
          <div class="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-teal-500/0 group-hover:from-emerald-500/5 group-hover:to-teal-500/5 transition-all duration-300"></div>
          
          <div class="relative z-10">
            <!-- Header -->
            <div class="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 mb-4">
              <div class="flex items-start gap-4 flex-1 min-w-0 w-full">
                <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-black text-xl flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg animate-pulse">
                  {{ getInitials(student.fullName) }}
                </div>
                <div class="flex-1 min-w-0">
                  <h3 class="font-black text-lg text-gray-900 dark:text-white truncate" :title="student.fullName">{{ student.fullName || $t('common.na', 'N/A') }}</h3>
                  <p class="text-sm text-gray-600 dark:text-gray-400 font-mono truncate">{{ student.studentId || $t('common.na', 'N/A') }}</p>
                  <p class="text-xs text-gray-500 truncate" :title="student.email">{{ student.email || $t('common.na', 'N/A') }}</p>
                </div>
              </div>
              <!-- Student Account Status Toggle -->
              <button 
                @click.stop="$emit('toggle-status', student.id, student.status)"
                :disabled="togglingId === student.id"
                :class="[
                  'px-3 py-1 rounded-lg font-bold text-xs self-start w-fit flex items-center gap-1 transition-all',
                  togglingId === student.id ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105',
                  student.status === 'active'
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/50'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                ]"
                :title="$t('staff.toggle_account_status', 'Click to toggle Account Status')"
              >
                <span v-if="togglingId === student.id" class="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                {{ student.status || $t('staff.unknown', 'Unknown') }}
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div class="bg-white dark:bg-gray-800 rounded-lg p-3">
                <p class="text-xs text-gray-500 mb-1">{{ $t('staff.major', 'Major') }}</p>
                <p class="font-bold text-sm text-gray-900 dark:text-white truncate" :title="student.major">{{ student.major || $t('common.na', 'N/A') }}</p>
              </div>
              <div class="bg-white dark:bg-gray-800 rounded-lg p-3">
                <p class="text-xs text-gray-500 mb-1">{{ $t('staff.class_of', 'Class Of') }}</p>
                <p class="font-bold text-sm text-gray-900 dark:text-white">{{ student.classOf || $t('common.na', 'N/A') }}</p>
              </div>
            </div>

            <!-- Registration Status -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-emerald-600 text-sm">how_to_reg</span>
                <span class="text-xs font-medium text-gray-600 dark:text-gray-400">{{ $t('staff.registration_label', 'Registration:') }}</span>
              </div>
              <!-- Registration Status Toggle -->
              <button 
                v-if="student.registration"
                @click.stop="$emit('toggle-registration', student.id, student.registration)"
                :disabled="togglingId === student.id"
                :class="[
                  'px-3 py-1 rounded-full text-xs font-bold w-fit flex items-center gap-1 transition-all',
                  togglingId === student.id ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105',
                  student.registration.attendanceConfirmed
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/50'
                    : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-900/50'
                ]"
                :title="$t('staff.toggle_registration_status', 'Click to toggle Registration Status')"
              >
                <span v-if="togglingId === student.id" class="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                {{ student.registration.attendanceConfirmed ? `✓ ${$t('staff.confirmed', 'Confirmed')}` : $t('staff.pending', 'Pending') }}
              </button>
              <span v-else class="text-xs text-gray-400 w-fit">{{ $t('staff.not_registered', 'Not Registered') }}</span>
            </div>
            
            <!-- Checked In By -->
            <div v-if="student.registration?.checkedInBy" class="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mt-2 sm:pl-6 pt-2 sm:pt-0">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-blue-600 text-sm">assignment_ind</span>
                <span class="text-xs text-gray-600 dark:text-gray-400">{{ $t('staff.checked_in_by', 'Checked in by:') }}</span>
              </div>
              <span class="font-bold text-gray-900 dark:text-white text-xs pl-6 sm:pl-0">{{ student.registration.checkedInBy.fullName }}</span>
            </div>

            <!-- Gown Size if available -->
            <div v-if="student.registration?.gownSize" class="mt-3 flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-3">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-teal-600 text-sm">checkroom</span>
                <span class="text-xs font-medium text-gray-600 dark:text-gray-400">{{ $t('staff.gown_size', 'Gown Size:') }}</span>
              </div>
              <span class="px-3 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-xs font-bold">
                {{ student.registration.gownSize }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="students.length > 0 && pagination.total > 1" class="flex flex-col sm:flex-row items-center justify-center gap-2 mt-6 pt-6 border-t-2 border-gray-200 dark:border-gray-700">
        <button
          @click="$emit('load-page', pagination.current - 1)"
          :disabled="pagination.current === 1"
          class="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
        >
          {{ $t('common.previous', 'Previous') }}
        </button>
        <span class="w-full sm:w-auto text-center px-6 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold text-gray-900 dark:text-white">
          {{ pagination.current }} / {{ pagination.total }}
        </span>
        <button
          @click="$emit('load-page', pagination.current + 1)"
          :disabled="pagination.current >= pagination.total"
          class="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
        >
          {{ $t('common.next', 'Next') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  students: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    required: true
  },
  exporting: {
    type: Boolean,
    required: true
  },
  importing: {
    type: Boolean,
    required: true
  },
  togglingId: {
    type: String,
    default: null
  },
  pagination: {
    type: Object,
    required: true
  },
  getInitials: {
    type: Function,
    required: true
  }
});

const emit = defineEmits(['export', 'import', 'toggle-status', 'toggle-registration', 'load-page']);

const studentImportInput = ref(null);

const onFileChange = (e) => {
  emit('import', e);
};
</script>
