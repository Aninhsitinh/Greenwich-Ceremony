<template>
  <ResponsiveLayout
    :navigation="navigation"
    :bottom-navigation="bottomNavigation"
    :page-title="$t('admin.edit_student')"
  >
    <div class="w-full max-w-3xl mx-auto px-4 py-6">
      <div class="flex items-center gap-4 mb-6">
        <button 
          @click="goBack"
          class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
        >
          <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Edit Student</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400">Update student information</p>
        </div>
      </div>

      <div v-if="loading" class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 animate-pulse">
        <div class="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div class="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>

      <div v-else class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
        <form @submit.prevent="saveStudent" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Full Name -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
              <input
                v-model="formData.fullName"
                type="text"
                required
                class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              />
            </div>

            <!-- Student ID -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Student ID</label>
              <input
                v-model="formData.studentId"
                type="text"
                class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              />
            </div>

            <!-- Email -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
              <input
                v-model="formData.email"
                type="email"
                required
                class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              />
            </div>

            <!-- Phone -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
              <input
                v-model="formData.phone"
                type="tel"
                class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              />
            </div>

            <!-- Major -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Major</label>
              <input
                v-model="formData.major"
                type="text"
                class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              />
            </div>

            <!-- Class Of -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Class Of</label>
              <input
                v-model="formData.classOf"
                type="number"
                class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              />
            </div>

            <!-- Status -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Status</label>
              <select
                v-model="formData.status"
                class="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#003087]/30 focus:border-[#003087] dark:focus:border-blue-500 text-sm dark:text-white transition-all"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option>
              </select>
            </div>
          </div>

          <div class="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
            <button
              type="button"
              @click="goBack"
              class="px-6 py-2.5 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-6 py-2.5 rounded-xl bg-[#003087] hover:bg-[#0052CC] text-white font-bold text-sm transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <span v-if="saving" class="material-symbols-outlined animate-spin">refresh</span>
              <span v-else class="material-symbols-outlined">save</span>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  </ResponsiveLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import ResponsiveLayout from '@/components/common/ResponsiveLayout.vue';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const loading = ref(true);
const saving = ref(false);
const studentId = route.params.id;

const formData = ref({
  fullName: '',
  studentId: '',
  email: '',
  phone: '',
  major: '',
  classOf: new Date().getFullYear(),
  status: 'active'
});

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

const fetchStudent = async () => {
  try {
    loading.value = true;
    // We fetch users list and find it, because there is no single GET /admin/users/:id endpoint currently
    const response = await api.get('/admin/users', { params: { limit: 1000 } });
    const users = response.data.data?.users || [];
    const student = users.find(u => u.id === studentId);
    
    if (student) {
      formData.value = {
        fullName: student.fullName || '',
        studentId: student.studentId || '',
        email: student.email || '',
        phone: student.phone || '',
        major: student.major || '',
        classOf: student.classOf || new Date().getFullYear(),
        status: student.status || 'active'
      };
    } else {
      toast.error('Student not found');
      goBack();
    }
  } catch (error) {
    console.error('Error fetching student details:', error);
    toast.error('Failed to load student details');
  } finally {
    loading.value = false;
  }
};

const saveStudent = async () => {
  try {
    saving.value = true;
    await api.put(`/admin/users/${studentId}`, formData.value);
    toast.success('Student updated successfully');
    goBack();
  } catch (error) {
    console.error('Error updating student:', error);
    toast.error(error.response?.data?.message || 'Failed to update student');
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.push('/admin/students');
};

onMounted(() => {
  if (studentId) {
    fetchStudent();
  } else {
    goBack();
  }
});
</script>
