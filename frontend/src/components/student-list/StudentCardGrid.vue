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

    <div v-else>
      <!-- Table View for Modern Look -->
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr class="border-b border-gray-200/50 dark:border-gray-700/50 text-sm">
              <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">{{ $t('staff.student', 'Student') }}</th>
              <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">
                <div class="flex flex-col gap-1">
                  <span>{{ $t('staff.major', 'Major') }}</span>
                  <select
                    :value="filterMajor"
                    @change="$emit('update:filterMajor', $event.target.value)"
                    class="mt-1 bg-transparent border-b border-gray-300 dark:border-gray-600 outline-none text-xs font-semibold text-gray-900 dark:text-white w-full cursor-pointer focus:border-[#003087]"
                  >
                    <option value="" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('common.all', 'All') }}</option>
                    <option value="Công Nghệ Thông Tin" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Công Nghệ Thông Tin</option>
                    <option value="Quản Trị Kinh Doanh" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Quản Trị Kinh Doanh</option>
                    <option value="Thiết Kế Đồ Họa" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Thiết Kế Đồ Họa</option>
                    <option value="Quản Trị Sự Kiện" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Quản Trị Sự Kiện</option>
                    <option value="Marketing" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Marketing</option>
                    <option value="Quản Trị Truyền Thông Đa Phương Tiện" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Quản Trị TT Đa Phương Tiện</option>
                    <option value="Kinh Doanh Quốc Tế" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Kinh Doanh Quốc Tế</option>
                    <option value="Trí Tuệ Nhân Tạo" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">Trí Tuệ Nhân Tạo</option>
                  </select>
                </div>
              </th>
              <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">
                <div class="flex flex-col gap-1">
                  <span>{{ $t('staff.status', 'Status') }}</span>
                  <select 
                    :value="filterStatus"
                    @change="$emit('update:filterStatus', $event.target.value)"
                    class="mt-1 bg-transparent border-b border-gray-300 dark:border-gray-600 outline-none text-xs font-semibold text-gray-900 dark:text-white w-full cursor-pointer focus:border-[#003087]"
                  >
                    <option value="" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.all_status', 'All') }}</option>
                    <option value="active" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.active', 'Active') }}</option>
                    <option value="inactive" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.inactive', 'Inactive') }}</option>
                  </select>
                </div>
              </th>
              <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">
                <div class="flex flex-col gap-1">
                  <span>{{ $t('staff.registration', 'Registration') }}</span>
                  <select 
                    :value="filterRegistration"
                    @change="$emit('update:filterRegistration', $event.target.value)"
                    class="mt-1 bg-transparent border-b border-gray-300 dark:border-gray-600 outline-none text-xs font-semibold text-gray-900 dark:text-white w-full cursor-pointer focus:border-[#003087]"
                  >
                    <option value="" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('common.all', 'All') }}</option>
                    <option value="confirmed" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.confirmed', 'Confirmed') }}</option>
                    <option value="pending" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.pending', 'Pending') }}</option>
                    <option value="unregistered" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('staff.not_registered', 'Not Registered') }}</option>
                  </select>
                </div>
              </th>
              <th class="py-4 px-4 font-black text-gray-500 uppercase tracking-wider">
                <div class="flex flex-col gap-1">
                  <span>{{ $t('staff.gown', 'Gown') }}</span>
                  <select 
                    :value="filterGownSize"
                    @change="$emit('update:filterGownSize', $event.target.value)"
                    class="mt-1 bg-transparent border-b border-gray-300 dark:border-gray-600 outline-none text-xs font-semibold text-gray-900 dark:text-white w-full cursor-pointer focus:border-[#003087]"
                  >
                    <option value="" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">{{ $t('common.all', 'All') }}</option>
                    <option value="S" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">S</option>
                    <option value="M" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">M</option>
                    <option value="L" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">L</option>
                    <option value="XL" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">XL</option>
                    <option value="XXL" class="text-gray-900 bg-white dark:text-white dark:bg-gray-800">XXL</option>
                  </select>
                </div>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100/50 dark:divide-gray-800/30">
            <tr v-if="students.length === 0">
              <td colspan="5" class="text-center py-16">
                <span class="material-symbols-outlined text-8xl text-gray-300 mb-4">person_off</span>
                <p class="text-gray-500 font-medium text-lg">{{ $t('staff.no_students_found', 'No students found') }}</p>
              </td>
            </tr>
            <template v-else>
              <tr
                v-for="student in students" 
                :key="student.id"
                class="group hover:bg-white/50 dark:hover:bg-white/[0.02] transition-colors"
              >
              <td class="py-4 px-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003087] to-[#0052CC] flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0 group-hover:scale-110 transition-transform">
                    {{ getInitials(student.fullName) }}
                  </div>
                  <div>
                    <h3 class="font-bold text-sm text-gray-900 dark:text-white" :title="student.fullName">{{ student.fullName || $t('common.na', 'N/A') }}</h3>
                    <p class="text-xs text-gray-500 font-mono">{{ student.studentId || $t('common.na', 'N/A') }}</p>
                    <p class="text-[10px] text-gray-400">{{ student.email || $t('common.na', 'N/A') }}</p>
                  </div>
                </div>
              </td>
              <td class="py-4 px-4">
                <p class="font-medium text-sm text-gray-900 dark:text-white" :title="student.major">{{ student.major || $t('common.na', 'N/A') }}</p>
                <p class="text-xs text-gray-500">{{ student.classOf || $t('common.na', 'N/A') }}</p>
              </td>
              <td class="py-4 px-4">
                <button 
                  @click.stop="$emit('toggle-status', student.id, student.status)"
                  :disabled="togglingId === student.id"
                  :class="[
                    'px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all',
                    togglingId === student.id ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105',
                    student.status === 'active'
                      ? 'bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 border border-gray-200/50 dark:border-gray-600'
                  ]"
                >
                  <span v-if="togglingId === student.id" class="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                  {{ student.status || $t('staff.unknown', 'Unknown') }}
                </button>
              </td>
              <td class="py-4 px-4">
                <button 
                  v-if="student.registration"
                  @click.stop="$emit('toggle-registration', student.id, student.registration)"
                  :disabled="togglingId === student.id"
                  :class="[
                    'px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all',
                    togglingId === student.id ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105',
                    student.registration.attendanceConfirmed
                      ? 'bg-blue-100/50 dark:bg-blue-900/30 text-[#003087] dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      : 'bg-orange-100/50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800'
                  ]"
                >
                  <span v-if="togglingId === student.id" class="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                  {{ student.registration.attendanceConfirmed ? `✓ ${$t('staff.confirmed', 'Confirmed')}` : $t('staff.pending', 'Pending') }}
                </button>
                <span v-else class="text-xs text-gray-400">{{ $t('staff.not_registered', 'Not Registered') }}</span>
                
                <div v-if="student.registration?.checkedInBy" class="flex items-center gap-1 mt-1 text-[10px] text-gray-500">
                  <span class="material-symbols-outlined text-[12px]">assignment_ind</span>
                  {{ student.registration.checkedInBy.fullName }}
                </div>
              </td>
              <td class="py-4 px-4">
                <span v-if="student.registration?.gownSize" class="px-3 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-lg text-xs font-bold">
                  {{ student.registration.gownSize }}
                </span>
                <span v-else class="text-xs text-gray-400">-</span>
              </td>
            </tr>
            </template>
          </tbody>
        </table>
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
  },
  filterMajor: {
    type: String,
    default: ''
  },
  filterStatus: {
    type: String,
    default: ''
  },
  filterRegistration: {
    type: String,
    default: ''
  },
  filterGownSize: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['export', 'import', 'toggle-status', 'toggle-registration', 'load-page', 'update:filterMajor', 'update:filterStatus', 'update:filterRegistration', 'update:filterGownSize']);

const studentImportInput = ref(null);

const onFileChange = (e) => {
  emit('import', e);
};
</script>
