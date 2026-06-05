<template>
  <div class="bg-white/60 dark:bg-white/[0.03] backdrop-blur-2xl rounded-[2.5rem] p-4 md:p-6 shadow-sm border border-gray-200/50 dark:border-white/5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <h2 class="text-xl font-bold text-gray-900 dark:text-white">{{ $t('staff.all_students', 'All Students') }}</h2>
      <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <input type="file" ref="studentImportInput" class="hidden" accept=".xlsx, .xls" @change="onFileChange">
        <button 
          @click="$emit('export')"
          :disabled="exporting"
          class="px-4 py-2 bg-white/50 dark:bg-black/20 text-gray-700 dark:text-gray-200 border border-gray-200/50 dark:border-white/5 rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 whitespace-nowrap backdrop-blur-sm"
        >
          <span v-if="exporting" class="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></span>
          <span class="material-symbols-outlined text-lg" v-else>download</span>
          {{ $t('staff.export', 'Export') }}
        </button>
        <button 
          @click="studentImportInput.click()"
          :disabled="importing"
          class="px-4 py-2 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-xl font-bold text-sm shadow-[0_4px_10px_rgba(0,48,135,0.3)] hover:shadow-[0_8px_20px_rgba(0,48,135,0.4)] transition-all flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
        >
          <span v-if="importing" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          <span class="material-symbols-outlined text-lg" v-else>upload_file</span>
          {{ $t('staff.import_excel', 'Import Excel') }}
        </button>
        <span class="px-4 py-2 bg-blue-100/50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-[#003087] dark:text-blue-300 rounded-full text-sm font-black tracking-widest uppercase w-fit whitespace-nowrap">
          {{ students.length }} {{ $t('staff.students', 'students') }}
        </span>
      </div>
    </div>

    <div v-if="loading" class="text-center py-16">
      <div class="inline-block w-16 h-16 border-4 border-[#003087]/20 border-t-[#003087] rounded-full animate-spin mb-4"></div>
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
          class="group relative overflow-hidden rounded-[2rem] bg-white/40 dark:bg-white/[0.02] backdrop-blur-sm p-6 border border-gray-200/50 dark:border-white/5 hover:border-[#003087]/50 dark:hover:border-[#0052CC]/50 transition-all duration-300 shadow-sm hover:shadow-lg dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] cursor-pointer"
        >
          <!-- Gradient Overlay on Hover -->
          <div class="absolute inset-0 bg-gradient-to-br from-[#003087]/0 to-blue-500/0 group-hover:from-[#003087]/5 group-hover:to-blue-500/5 transition-all duration-300"></div>
          
          <div class="relative z-10">
            <!-- Header -->
            <div class="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 mb-4">
              <div class="flex items-start gap-4 flex-1 min-w-0 w-full">
                <div class="w-16 h-16 rounded-[1.25rem] bg-gradient-to-br from-[#003087] to-[#0052CC] flex items-center justify-center text-white font-black text-xl flex-shrink-0 group-hover:scale-110 transition-transform shadow-[0_8px_20px_rgba(0,48,135,0.3)]">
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
                    ? 'bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-300 hover:bg-blue-200/50 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800'
                    : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200/50 dark:border-gray-600'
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
                    ? 'bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-300 hover:bg-blue-200/50 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800'
                    : 'bg-orange-100/50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 hover:bg-orange-200/50 dark:hover:bg-orange-900/50 border border-orange-200 dark:border-orange-800'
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
          class="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
        >
          {{ $t('common.previous', 'Previous') }}
        </button>
        <span class="w-full sm:w-auto text-center px-6 py-3 bg-white/50 dark:bg-white/5 backdrop-blur-md rounded-xl font-bold text-gray-900 dark:text-white border border-gray-200/50 dark:border-white/5 shadow-sm">
          {{ pagination.current }} / {{ pagination.total }}
        </span>
        <button
          @click="$emit('load-page', pagination.current + 1)"
          :disabled="pagination.current >= pagination.total"
          class="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#003087] to-[#0052CC] text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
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
