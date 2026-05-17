<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('admin.student_management')"
  >
    <div class="flex h-full overflow-hidden">

      <!-- ═══════════════ LEFT PANEL: Student List ═══════════════ -->
      <div 
        :class="[
          'flex flex-col h-full overflow-hidden transition-all duration-300',
          selectedStudent ? 'hidden lg:flex lg:w-1/2 xl:w-[55%] border-r border-gray-200 dark:border-gray-700' : 'flex w-full'
        ]"
      >
        <!-- Header -->
        <div class="px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/20 flex-shrink-0">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Student Management</h1>
              <p class="text-sm text-gray-500 dark:text-gray-400">Manage all student records and registrations</p>
            </div>
            <button @click="showAddModal = true" class="btn btn-primary py-2 px-4 text-sm">
              <span class="material-symbols-outlined text-lg">person_add</span>
              <span class="hidden sm:inline">Add Student</span>
            </button>
          </div>

          <!-- Stats Row -->
          <div class="grid grid-cols-4 gap-3 mb-4">
            <template v-if="loading">
              <div v-for="i in 4" :key="i" class="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse"></div>
            </template>
            <template v-else>
              <div class="bg-gradient-to-br from-[#003087] to-[#0052CC] rounded-xl p-3 text-white">
                <p class="text-xl font-black">{{ students.length }}</p>
                <p class="text-[10px] font-semibold text-white/70 uppercase tracking-wide">Total</p>
              </div>
              <div class="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3">
                <p class="text-xl font-black text-emerald-700 dark:text-emerald-400">{{ activeStudents }}</p>
                <p class="text-[10px] font-semibold text-emerald-600/70 uppercase tracking-wide">Active</p>
              </div>
              <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
                <p class="text-xl font-black text-blue-700 dark:text-blue-400">{{ registeredStudents }}</p>
                <p class="text-[10px] font-semibold text-blue-600/70 uppercase tracking-wide">Registered</p>
              </div>
              <div class="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3">
                <p class="text-xl font-black text-amber-700 dark:text-amber-400">{{ pendingStudents }}</p>
                <p class="text-[10px] font-semibold text-amber-600/70 uppercase tracking-wide">Pending</p>
              </div>
            </template>
          </div>

          <!-- Search & Filters -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-2 relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#003087] dark:text-blue-400 text-xl">search</span>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search by name, ID, email..."
                class="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              />
            </div>
            <select
              v-model="filterStatus"
              class="px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 text-sm dark:text-white"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
            </select>
          </div>
        </div>

        <!-- Bulk Actions Bar -->
        <div v-if="selectedIds.length > 0" class="px-6 py-3 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800 flex items-center justify-between flex-shrink-0 animate-fade-in">
          <div class="flex items-center gap-3">
            <span class="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">{{ selectedIds.length }}</span>
            <span class="text-sm font-medium text-blue-900 dark:text-blue-300">students selected</span>
          </div>
          <div class="flex items-center gap-2">
            <button @click="bulkEmail" class="btn btn-sm bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700 text-blue-700 dark:text-blue-400 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors">
              <span class="material-symbols-outlined text-[16px]">mail</span>
              Email Selected
            </button>
            <button @click="bulkExport" class="btn btn-sm bg-[#003087] hover:bg-[#0052CC] text-white py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors shadow-sm">
              <span class="material-symbols-outlined text-[16px]">download</span>
              Export Selected
            </button>
          </div>
        </div>

        <!-- Student Table -->
        <div class="flex-1 overflow-y-auto">
          <!-- Table Header for Select All -->
          <div v-if="filteredStudents.length > 0 && !loading" class="flex items-center gap-3 px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 sticky top-0 z-10">
            <input 
              type="checkbox" 
              :checked="isAllSelected"
              @change="toggleSelectAll"
              class="w-4 h-4 rounded border-gray-300 text-[#003087] focus:ring-[#003087] dark:border-gray-600 dark:bg-gray-700"
            />
            <span class="text-xs font-bold text-gray-500 uppercase tracking-wider">Select All</span>
          </div>

          <div v-if="loading" class="p-6 space-y-3">
            <div v-for="i in 6" :key="i" class="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 animate-pulse">
              <div class="w-4 h-4 rounded bg-gray-200 dark:bg-gray-700 flex-shrink-0"></div>
              <div class="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0"></div>
              <div class="flex-1 space-y-2">
                <div class="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div class="h-2.5 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          </div>

          <div v-else-if="filteredStudents.length === 0" class="flex flex-col items-center justify-center h-64 text-gray-400">
            <span class="material-symbols-outlined text-6xl mb-3">person_off</span>
            <p class="font-semibold">No students found</p>
          </div>

          <div v-else class="divide-y divide-gray-100 dark:divide-gray-800">
            <div
              v-for="student in filteredStudents"
              :key="student.id"
              :class="[
                'w-full flex items-center gap-3 px-5 py-3.5 text-left transition-all hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer',
                selectedStudent?.id === student.id 
                  ? 'bg-[#003087]/5 dark:bg-blue-900/20 border-l-4 border-[#003087] dark:border-blue-400' 
                  : selectedIds.includes(student.id) ? 'bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-transparent' : 'border-l-4 border-transparent'
              ]"
              @click="selectStudent(student)"
            >
              <input 
                type="checkbox" 
                :value="student.id"
                v-model="selectedIds"
                @click.stop
                class="w-4 h-4 rounded border-gray-300 text-[#003087] focus:ring-[#003087] dark:border-gray-600 dark:bg-gray-700 flex-shrink-0"
              />
              <div class="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold text-sm shadow-sm"
                :style="`background: linear-gradient(135deg, #003087, #0052CC)`">
                {{ student.fullName?.charAt(0) || '?' }}
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-semibold text-gray-900 dark:text-white text-sm truncate">{{ student.fullName }}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ student.studentId }} · {{ student.major }}</p>
              </div>
              <Badge :variant="student.status === 'active' ? 'success' : 'default'" class="flex-shrink-0 text-[10px]">
                {{ student.status || 'N/A' }}
              </Badge>
            </div>
          </div>

          <!-- Pagination info -->
          <div v-if="filteredStudents.length > 0" class="px-5 py-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
            Showing {{ filteredStudents.length }} of {{ students.length }} students
          </div>
        </div>
      </div>

      <!-- ═══════════════ RIGHT PANEL: Student Detail ═══════════════ -->
      <transition name="panel-slide">
        <div v-if="selectedStudent" class="flex flex-col w-full lg:flex-1 h-full overflow-hidden bg-white dark:bg-gray-900">
          
          <!-- Panel Header -->
          <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 flex-shrink-0">
            <button 
              @click="selectedStudent = null"
              class="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
            >
              <span class="material-symbols-outlined">arrow_back</span>
            </button>
            <h2 class="font-bold text-gray-900 dark:text-white text-lg flex-1">Student Detail</h2>
            <button 
              @click="selectedStudent = null"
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
                  {{ selectedStudent.fullName?.charAt(0) || '?' }}
                </div>
                <div>
                  <h3 class="text-xl font-black">{{ selectedStudent.fullName }}</h3>
                  <p class="text-white/70 text-sm">{{ selectedStudent.studentId }}</p>
                  <p class="text-white/70 text-sm">{{ selectedStudent.email }}</p>
                </div>
              </div>
            </div>

            <!-- Info Grid -->
            <div class="grid grid-cols-2 gap-3">
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Major</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ selectedStudent.major || 'N/A' }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Class Of</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ selectedStudent.classOf || 'N/A' }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Phone</p>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ selectedStudent.phone || 'N/A' }}</p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p class="text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide font-semibold">Account Status</p>
                <Badge :variant="selectedStudent.status === 'active' ? 'success' : 'default'">
                  {{ selectedStudent.status || 'N/A' }}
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
                  selectedStudent.journeyRegistrationCompleted 
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                ]">
                  {{ selectedStudent.journeyRegistrationCompleted ? '✓ Registered' : 'Not Registered' }}
                </span>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex flex-col gap-2 pt-2">
              <button
                @click="editStudent(selectedStudent)"
                class="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#003087] text-white font-bold text-sm hover:bg-[#0052CC] transition-colors shadow-navy"
              >
                <span class="material-symbols-outlined text-lg">edit</span>
                Edit Student
              </button>
              <button
                @click="deleteStudent(selectedStudent)"
                class="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-200 dark:border-red-800"
              >
                <span class="material-symbols-outlined text-lg">delete</span>
                Delete Student
              </button>
            </div>
          </div>
        </div>
      </transition>

      <!-- Empty right panel hint (desktop) -->
      <div v-if="!selectedStudent" class="hidden lg:flex flex-1 items-center justify-center bg-gray-50/50 dark:bg-gray-900/20 border-l border-gray-100 dark:border-gray-800">
        <div class="text-center text-gray-400 dark:text-gray-600">
          <span class="material-symbols-outlined text-6xl mb-3 block">person_search</span>
          <p class="font-semibold text-sm">Select a student to view details</p>
        </div>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';
import Badge from '@/components/common/Badge.vue';
import SkeletonLoader from '@/components/common/SkeletonLoader.vue';
import api from '@/services/api';

const router = useRouter();

const navigation = [
  { path: '/admin', icon: 'dashboard', label: 'Dashboard' },
  { path: '/admin/students', icon: 'group', label: 'Student Management' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Registrations' },
  { path: '/admin/tickets', icon: 'confirmation_number', label: 'Ticket Management' },
  { path: '/admin/seats', icon: 'event_seat', label: 'Seat Management' },
  { path: '/admin/audit-logs', icon: 'policy', label: 'Audit Logs' },
  { path: '/admin/settings', icon: 'settings', label: 'System Settings' }
];

const bottomNavigation = [
  { path: '/admin', icon: 'home', label: 'Home' },
  { path: '/admin/students', icon: 'group', label: 'Students' },
  { path: '/admin/registrations', icon: 'how_to_reg', label: 'Register' },
  { path: '/admin/audit-logs', icon: 'policy', label: 'Audit Logs' },
  { path: '/admin/settings', icon: 'settings', label: 'Settings' }
];

const students = ref([]);
const searchQuery = ref('');
const filterMajor = ref('');
const filterStatus = ref('');
const showAddModal = ref(false);
const loading = ref(false);
const selectedStudent = ref(null);
const selectedIds = ref([]);

const filteredStudents = computed(() => {
  let result = students.value;
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(s =>
      s.fullName?.toLowerCase().includes(query) ||
      s.studentId?.toLowerCase().includes(query) ||
      s.email?.toLowerCase().includes(query)
    );
  }
  if (filterStatus.value) {
    result = result.filter(s => s.status === filterStatus.value);
  }
  return result;
});

const activeStudents = computed(() => students.value.filter(s => s.status === 'active').length);
const registeredStudents = computed(() => students.value.filter(s => s.journeyRegistrationCompleted).length);
const pendingStudents = computed(() => students.value.filter(s => !s.journeyRegistrationCompleted).length);

const selectStudent = (student) => {
  selectedStudent.value = selectedStudent.value?.id === student.id ? null : student;
};

const fetchStudents = async () => {
  try {
    loading.value = true;
    const response = await api.get('/admin/users', { params: { role: 'student', limit: 100 } });
    students.value = response.data.data?.users || [];
  } catch (error) {
    console.error('Error fetching students:', error);
    students.value = [];
  } finally {
    loading.value = false;
  }
};

const editStudent = (student) => {
  router.push(`/admin/students/${student.id}/edit`);
};

const deleteStudent = async (student) => {
  if (confirm(`Are you sure you want to delete ${student.fullName}?`)) {
    try {
      await api.delete(`/users/${student.id}`);
      students.value = students.value.filter(s => s.id !== student.id);
      selectedStudent.value = null;
      selectedIds.value = selectedIds.value.filter(id => id !== student.id);
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('Failed to delete student');
    }
  }
};

const isAllSelected = computed(() => {
  return filteredStudents.value.length > 0 && selectedIds.value.length === filteredStudents.value.length;
});

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedIds.value = [];
  } else {
    selectedIds.value = filteredStudents.value.map(s => s.id);
  }
};

const bulkEmail = () => {
  const selectedStudents = students.value.filter(s => selectedIds.value.includes(s.id));
  const emails = selectedStudents.map(s => s.email).filter(Boolean);
  if (emails.length === 0) {
    alert('No emails found for selected students.');
    return;
  }
  const mailtoLink = `mailto:?bcc=${emails.join(',')}&subject=Notice from Greenwich Ceremony Admin`;
  window.location.href = mailtoLink;
};

const bulkExport = () => {
  const selectedStudents = students.value.filter(s => selectedIds.value.includes(s.id));
  if (selectedStudents.length === 0) return;
  
  const headers = ['Student ID', 'Full Name', 'Email', 'Major', 'Class Of', 'Status', 'Registered'];
  const csvContent = [
    headers.join(','),
    ...selectedStudents.map(s => [
      `"${s.studentId || ''}"`,
      `"${s.fullName || ''}"`,
      `"${s.email || ''}"`,
      `"${s.major || ''}"`,
      `"${s.classOf || ''}"`,
      `"${s.status || ''}"`,
      `"${s.journeyRegistrationCompleted ? 'Yes' : 'No'}"`
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'students_export.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

onMounted(() => { fetchStudents(); });
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

.panel-slide-enter-active { transition: all 0.3s cubic-bezier(0.32, 0.72, 0, 1); }
.panel-slide-leave-active { transition: all 0.2s ease; }
.panel-slide-enter-from { transform: translateX(24px); opacity: 0; }
.panel-slide-leave-to { transform: translateX(24px); opacity: 0; }
</style>
