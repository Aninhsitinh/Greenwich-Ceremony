import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import api from '@/services/api';
import { useToast } from 'vue-toastification';

export function useStaffStudents() {
  const { t } = useI18n();
  const toast = useToast();

  const navigation = computed(() => [
    { path: '/staff', icon: 'dashboard', label: t('staff.nav_dashboard') },
    { path: '/staff/analytics', icon: 'analytics', label: t('staff.nav_analytics') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_qr') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/logistics', icon: 'inventory_2', label: t('staff.nav_logistics', 'Logistics') },
    { path: '/staff/finance', icon: 'payments', label: t('staff.nav_refunds', 'Refunds') },
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') },
    { path: '/staff/monitor', icon: 'monitor_heart', label: t('staff.nav_monitor') },
    { path: '/staff/settings', icon: 'settings', label: t('staff.nav_settings') },
    { path: '/staff/chat', icon: 'support_agent', label: t('staff.nav_chat') }
  ]);

  const bottomNavigation = computed(() => [
    { path: '/staff', icon: 'home', label: t('staff.nav_home') },
    { path: '/staff/qr-scanner', icon: 'qr_code_scanner', label: t('staff.nav_scan') },
    { path: '/staff/seat-management', icon: 'event_seat', label: t('staff.nav_seat') },
    { path: '/staff/gown-collection', icon: 'checkroom', label: t('staff.nav_gown') },
    { path: '/staff/student-list', icon: 'group', label: t('staff.nav_students') }
  ]);

  // State
  const loading = ref(true);
  const importing = ref(false);
  const exporting = ref(false);
  const studentImportInput = ref(null);
  const togglingId = ref(null);
  const students = ref([]);
  const statistics = ref(null);
  const pagination = ref({ current: 1, total: 1, count: 0, totalItems: 0 });

  // Filters
  const searchQuery = ref('');
  const filterMajor = ref('');
  const filterStatus = ref('');
  const filterRegistration = ref('');
  const filterGownSize = ref('');

  // Computed stats
  const statCards = computed(() => [
    {
      icon: 'school',
      value: statistics.value?.total || 0,
      label: t('staff.total_students', 'Total Students'),
      bg: 'bg-emerald-100 dark:bg-emerald-900/20',
      color: 'text-emerald-600',
      gradient: 'bg-gradient-to-br from-emerald-500 to-teal-500'
    },
    {
      icon: 'check_circle',
      value: statistics.value?.active || 0,
      label: t('staff.active', 'Active'),
      bg: 'bg-teal-100 dark:bg-teal-900/20',
      color: 'text-teal-600',
      gradient: 'bg-gradient-to-br from-teal-500 to-cyan-500'
    },
    {
      icon: 'how_to_reg',
      value: statistics.value?.registered || 0,
      label: t('staff.registered', 'Registered'),
      bg: 'bg-cyan-100 dark:bg-cyan-900/20',
      color: 'text-cyan-600',
      gradient: 'bg-gradient-to-br from-cyan-500 to-blue-500'
    },
    {
      icon: 'verified',
      value: statistics.value?.confirmed || 0,
      label: t('staff.confirmed', 'Confirmed'),
      bg: 'bg-blue-100 dark:bg-blue-900/20',
      color: 'text-blue-600',
      gradient: 'bg-gradient-to-br from-blue-500 to-indigo-500'
    },
    {
      icon: 'percent',
      value: `${statistics.value?.registrationRate || 0}%`,
      label: t('staff.registration_rate', 'Registration Rate'),
      bg: 'bg-indigo-100 dark:bg-indigo-900/20',
      color: 'text-indigo-600',
      gradient: 'bg-gradient-to-br from-indigo-500 to-purple-500'
    }
  ]);

  // Load students
  const loadStudents = async (page = 1) => {
    loading.value = true;
    try {
      const params = { page, limit: 20 };
      if (searchQuery.value) params.search = searchQuery.value;
      if (filterMajor.value) params.major = filterMajor.value;
      if (filterStatus.value) params.status = filterStatus.value;
      if (filterRegistration.value) params.registration = filterRegistration.value;
      if (filterGownSize.value) params.gownSize = filterGownSize.value;

      const response = await api.get('/staff/students', { params });
      if (response.data.success) {
        students.value = response.data.data.students;
        statistics.value = response.data.data.statistics;
        pagination.value = response.data.data.pagination;
      }
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      loading.value = false;
    }
  };

  const loadPage = (page) => {
    loadStudents(page);
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const toggleStudentStatus = async (studentId, currentStatus) => {
    if (togglingId.value) return;
    togglingId.value = studentId;

    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';

    try {
      const response = await api.patch(`/staff/students/${studentId}/status`, { status: newStatus });
      if (response.data.success) {
        toast.success(response.data.message || t('staff.student_status_updated', { status: newStatus }, `Student status updated to ${newStatus}`));
        const index = students.value.findIndex(s => s.id === studentId);
        if (index !== -1) {
          students.value[index].status = newStatus;
        }
      }
    } catch (error) {
      console.error('Error toggling student status:', error);
      toast.error(error.response?.data?.message || t('staff.failed_update_student_status', 'Failed to update student status'));
    } finally {
      togglingId.value = null;
    }
  };

  const toggleRegistrationStatus = async (studentId, currentRegistration) => {
    if (togglingId.value) return;
    if (!currentRegistration || !currentRegistration.id) {
      toast.warning(t('staff.student_no_valid_registration', 'Student does not have a valid registration to update.'));
      return;
    }

    togglingId.value = studentId;
    const currentStatus = currentRegistration.attendanceConfirmed ? 'confirmed' : 'pending';
    const newStatus = currentStatus === 'confirmed' ? 'pending' : 'confirmed';

    try {
      const response = await api.patch(`/registrations/${currentRegistration.id}/status`, { status: newStatus });
      if (response.data.success) {
        toast.success(response.data.message || t('staff.registration_marked_as', { status: newStatus }, `Registration marked as ${newStatus}`));
        const index = students.value.findIndex(s => s.id === studentId);
        if (index !== -1) {
          students.value[index].registration.attendanceConfirmed = newStatus === 'confirmed';
        }
      }
    } catch (error) {
      console.error('Error toggling registration status:', error);
      toast.error(error.response?.data?.message || t('staff.failed_update_registration_status', 'Failed to update registration status'));
    } finally {
      togglingId.value = null;
    }
  };

  const handleImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    importing.value = true;
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/import/students', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        toast.success(response.data.message);
        loadStudents(1);
      }
    } catch (error) {
      console.error('Error importing students:', error);
      toast.error(error.response?.data?.message || t('staff.failed_import_students', 'Failed to import students'));
    } finally {
      importing.value = false;
      if (event.target) event.target.value = '';
    }
  };

  const handleExport = async () => {
    exporting.value = true;
    try {
      const response = await api.get('/staff/export/students', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students_export.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(t('staff.export_download_success', 'Export downloaded successfully'));
    } catch (error) {
      console.error('Error exporting students:', error);
      toast.error(t('staff.failed_export_students', 'Failed to export students'));
    } finally {
      exporting.value = false;
    }
  };

  const initListeners = () => {
    loadStudents();

    // Socket.io Real-time synchronization
    const socket = window._ceremonySocket;
    const updateHandler = () => {
      loadStudents(pagination.value.current);
    };

    if (socket) {
      socket.on('registration:created', updateHandler);
      socket.on('registration:updated', updateHandler);
      socket.on('registration:cancelled', updateHandler);
      socket.on('registration:status_updated', updateHandler);
    }

    return () => {
      if (socket) {
        socket.off('registration:created', updateHandler);
        socket.off('registration:updated', updateHandler);
        socket.off('registration:cancelled', updateHandler);
        socket.off('registration:status_updated', updateHandler);
      }
    };
  };

  return {
    navigation,
    bottomNavigation,
    loading,
    importing,
    exporting,
    studentImportInput,
    togglingId,
    students,
    statistics,
    pagination,
    searchQuery,
    filterMajor,
    filterStatus,
    filterRegistration,
    filterGownSize,
    statCards,
    loadStudents,
    loadPage,
    getInitials,
    toggleStudentStatus,
    toggleRegistrationStatus,
    handleImport,
    handleExport,
    initListeners
  };
}
