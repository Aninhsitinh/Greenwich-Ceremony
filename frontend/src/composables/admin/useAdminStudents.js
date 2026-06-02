import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/services/api';
import { useToast } from 'vue-toastification';
import { useConfirmDialog } from '@/composables/common/useConfirmDialog';

export function useAdminStudents() {
  const router = useRouter();
  const toast = useToast();
  const { confirm } = useConfirmDialog();

  const students = ref([]);
  const searchQuery = ref('');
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
      toast.error('Failed to fetch students list');
      students.value = [];
    } finally {
      loading.value = false;
    }
  };

  const editStudent = (student) => {
    router.push(`/admin/students/${student.id}/edit`);
  };

  const deleteStudent = async (student) => {
    const confirmed = await confirm({
      title: 'Delete Student?',
      message: `Are you sure you want to delete ${student.fullName}? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger'
    });
    if (confirmed) {
      try {
        await api.delete(`/admin/users/${student.id}`);
        students.value = students.value.filter(s => s.id !== student.id);
        selectedStudent.value = null;
        selectedIds.value = selectedIds.value.filter(id => id !== student.id);
        toast.success('Student deleted successfully');
      } catch (error) {
        console.error('Error deleting student:', error);
        toast.error('Failed to delete student');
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
      toast.error('No emails found for selected students.');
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

  onMounted(() => {
    fetchStudents();
  });

  return {
    students,
    searchQuery,
    filterStatus,
    showAddModal,
    loading,
    selectedStudent,
    selectedIds,
    filteredStudents,
    activeStudents,
    registeredStudents,
    pendingStudents,
    selectStudent,
    fetchStudents,
    editStudent,
    deleteStudent,
    isAllSelected,
    toggleSelectAll,
    bulkEmail,
    bulkExport
  };
}
